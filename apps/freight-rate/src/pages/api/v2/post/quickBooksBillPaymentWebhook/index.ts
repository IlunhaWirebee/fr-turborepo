import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { isRequestValid } from '@/lib/helpers';
import { QuickBooksWebhookResponse } from '@/@types/QuickBooks';
import { getQuickBooksBillPaymentById } from '@/lib/api-helpers/quickBooks';
import {
  createInternalQBBillPayment,
  getQBPaymentByTaiBillPaymentId,
  updateInternalQBBillPayment,
} from '@/lib/api-helpers/billPayments';
import { getInternalBillByQBBillId } from '@/lib/api-helpers/bills';
import {
  CreateTaiBillPayment,
  TaiBillPaymentCheckTypes,
  TaiBillPaymentVendorTypes,
} from '@/@types/TAI';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { getVendorByQBVendorId } from '@/lib/api-helpers/vendors';

const QUICK_BOOKS_CREATE_OPERATION = 'Create';
const QUICK_BOOKS_BILL_PAYMENT_ENTITY = 'BillPayment';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const isValid = isRequestValid(
      req.headers,
      JSON.stringify(req.body),
      process.env.NEXT_PRIVATE_QUICK_BOOKS_WEBHOOKS_VERIFY_TOKEN!,
    );
    if (!isValid) {
      logger.error(`<quickBooksBillPaymentWebhook> - Invalid request signature`, {
        headers: req.headers,
        body: req.body,
      });
      return res.status(500).json({ error: 'An error occurred', success: false });
    }

    const billPayment: QuickBooksWebhookResponse = req.body;
    // there are CRUD possible actions, we care about 'Create' only ?

    logger.info(`<quickBooksBillPaymentWebhook> Received bill payment payment webhook`, {
      billPayment,
    });
    handleBillPaymentWebhook(billPayment).catch((error) => {
      logger.error(`<quickBooksBillPaymentWebhook> - handleBillPaymentWebhook error`, {
        error: JSON.stringify(error),
        body: req.body,
      });
    });

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error(`<quickBooksBillPaymentWebhook> - error`, {
      error: JSON.stringify(error),
      body: req.body,
    });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const handleBillPaymentWebhook = async (billPayment: QuickBooksWebhookResponse): Promise<void> => {
  for (const event of billPayment.eventNotifications) {
    for (const entity of event.dataChangeEvent.entities) {
      logger.info(`<quickBooksBillPaymentWebhook> Processing bill payment with ID: ${entity.id}`);

      if (
        entity.operation !== QUICK_BOOKS_CREATE_OPERATION ||
        entity.name !== QUICK_BOOKS_BILL_PAYMENT_ENTITY
      ) {
        logger.info(
          `<quickBooksBillPaymentWebhook> Skipping non-create bill payment event for entity ID: ${entity.id}`,
        );
        continue;
      }
      await handleBillPaymentCreationEvent(entity.id);
      // Here you can add logic to process the bill payment, e.g., update your database
    }
  }
};

const handleBillPaymentCreationEvent = async (billPaymentId: string): Promise<void> => {
  const { createTaiBillPayment, syncTaiBillPayment } = taiApiHelpers();

  const qbBillPayment = await getQuickBooksBillPaymentById(billPaymentId);

  if (!qbBillPayment?.VendorRef?.value) {
    logger.warn(
      `<handleBillPaymentCreationEvent> - No VendorRef found for QB Bill Payment ID: ${billPaymentId}`,
    );
    return;
  }
  const internalVendor = await getVendorByQBVendorId(qbBillPayment?.VendorRef?.value || '');
  const taiBillPaymentLineItems: CreateTaiBillPayment['lineItems'] = [];

  const internalLineItems: any[] = [];
  let shipmentId: number | null = null;
  let taiBillId: number | null = null;

  if (!internalVendor) {
    logger.warn(
      `<handleBillPaymentCreationEvent> - No internal vendor found for QB Vendor ID: ${qbBillPayment?.VendorRef?.value}`,
    );
    return;
  }

  for (const line of qbBillPayment?.Line || []) {
    const internalBill = await getInternalBillByQBBillId(line.LinkedTxn[0]?.TxnId);

    if (!internalBill) {
      logger.warn(
        `<handleBillPaymentCreationEvent> - No internal bill found for QB Bill ID: ${line.LinkedTxn[0]?.TxnId}`,
      );
      continue;
    }
    shipmentId = internalBill.rawTaiBill.shipmentId;
    taiBillId = internalBill.taiBillId;

    const id = await createInternalQBBillPayment({
      qbPaymentId: qbBillPayment?.Id,
      qbBillId: line.LinkedTxn[0]?.TxnId,
      billId: internalBill?.id,
      amount: qbBillPayment?.TotalAmt,
      paymentDate: qbBillPayment?.TxnDate,
      type: qbBillPayment?.PayType,
      rawQBPayment: qbBillPayment,
    });
    taiBillPaymentLineItems.push({
      billId: internalBill.taiBillId,
      amountApplied: qbBillPayment?.TotalAmt || 0,
    });
    internalLineItems.push({
      id,
      taiBillId: internalBill.taiBillId,
      amountApplied: qbBillPayment?.TotalAmt || 0,
    });
  }

  await createTaiBillPayment({
    vendorType: TaiBillPaymentVendorTypes.Carrier,
    lineItems: taiBillPaymentLineItems,
    vendorId: internalVendor?.taiId,
    checkDate: qbBillPayment.TxnDate,
    checkType: TaiBillPaymentCheckTypes.ACH,
    checkMemo: shipmentId.toString(),
  });

  if (taiBillId) {
    await syncTaiBillPayment({
      billPaymentId: taiBillId,
      transactionId: qbBillPayment.Id,
    });
  }

  await updateInternalQbPaymentsWithTaiIds(internalLineItems);
};

const updateInternalQbPaymentsWithTaiIds = async (
  internalLineItems: { id: number; taiBillId: number; amountApplied: number }[],
): Promise<void> => {
  const { getTaiBillById } = taiApiHelpers();
  try {
    for (const item of internalLineItems) {
      const taiBill = await getTaiBillById(item.taiBillId);
      const paymentLineItems = taiBill.paymentLineItems.filter(
        (payment) =>
          payment.amountApplied === item.amountApplied && payment.billId === item.taiBillId,
      );

      if (!paymentLineItems.length) {
        logger.warn(
          `<updateInternalQbPaymentsWithTaiIds> - No matching payment line items found for TAI Bill ID: ${item.taiBillId} and amountApplied: ${item.amountApplied}`,
        );
        continue;
      }
      if (paymentLineItems.length === 1) {
        await updateInternalQBBillPayment(item.id, {
          taiBillPaymentId: paymentLineItems[0].billPaymentLineItemId,
        });
        continue;
      }

      logger.warn(
        `<updateInternalQbPaymentsWithTaiIds> - Multiple matching payment line items found for TAI Bill ID: ${item.taiBillId} and amountApplied: ${item.amountApplied}`,
      );
      for (const paymentLineItem of paymentLineItems) {
        // check if billPaymentLineItemId already exist in internal QBBillPayments
        const existingQBBillPayment = await getQBPaymentByTaiBillPaymentId(
          paymentLineItem.billPaymentLineItemId,
        );

        if (!existingQBBillPayment) {
          await updateInternalQBBillPayment(item.id, {
            taiBillPaymentId: paymentLineItem.billPaymentLineItemId,
          });
          break;
        }
      }
    }
  } catch (error) {
    logger.error(`<updateInternalQbPaymentsWithTaiIds> - error`, { error });
  }
};
