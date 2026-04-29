import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { isRequestValid, roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { QuickBooksLegacyWebhookResponse, QuickBooksWebhookResponse } from '@/@types/QuickBooks';
import { getQuickBooksBillPaymentById } from '@/lib/api-helpers/quickBooks';
import {
  createInternalQBBillPayment,
  getQBPaymentByQBIdAndInternalBillId,
  updateInternalQBBillPayment,
} from '@/lib/api-helpers/billPayments';
import { getInternalBillByQBTxnId, updateInternalBill } from '@/lib/api-helpers/bills';
import {
  CreateTaiBillPayment,
  TaiBillPaymentCheckTypes,
  TaiBillPaymentVendorTypes,
} from '@/@types/TAI';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { getVendorByQBVendorId } from '@/lib/api-helpers/vendors';

const QUICK_BOOKS_CREATE_OPERATION = 'Create';
const QUICK_BOOKS_BILL_PAYMENT_ENTITY = 'BillPayment';
const QUICK_BOOKS_BILL_PAYMENT_CLOUD_EVENT = 'qbo.billpayment.created.v1';
const TAI_GENERAL_LEDGER_ACCOUNT_ID = 1264;

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const rawBody = await getRawRequestBody(req);

    const isValid = isRequestValid(
      req.headers,
      rawBody,
      process.env.NEXT_PRIVATE_QUICK_BOOKS_WEBHOOKS_VERIFY_TOKEN!,
    );
    if (!isValid) {
      logger.error(`<quickBooksBillPaymentWebhook> - Invalid request signature`, {
        headers: JSON.stringify(req.headers),
      });
      return res.status(500).json({ error: 'An error occurred', success: false });
    }

    const billPayment: QuickBooksWebhookResponse = JSON.parse(rawBody);

    logger.info(`<quickBooksBillPaymentWebhook> Received bill payment payment webhook`, {
      billPayment: JSON.stringify(billPayment),
    });

    handleBillPaymentWebhook(billPayment);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error(`<quickBooksBillPaymentWebhook> - error: ${JSON.stringify(error?.message)}`);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const getRawRequestBody = async (req: NextApiRequest): Promise<string> => {
  const chunks: Buffer[] = [];

  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  // @ts-ignore - Buffer.concat is available in Node.js and should be recognized by TypeScript, but if there are issues with the type definitions, we can ignore the error here.
  return Buffer.concat(chunks).toString('utf8');
};

const handleBillPaymentWebhook = async (billPayment: QuickBooksWebhookResponse): Promise<void> => {
  try {
    const billPaymentIds = getBillPaymentCreationEventIds(billPayment);

    for (const billPaymentId of billPaymentIds) {
      logger.info(
        `<quickBooksBillPaymentWebhook> Processing bill payment with ID: ${billPaymentId}`,
      );
      await handleBillPaymentCreationEvent(billPaymentId);
    }
  } catch (error: any) {
    logger.error(`<handleBillPaymentWebhook> - error: ${JSON.stringify(error?.message)}`);
  }
};

const getBillPaymentCreationEventIds = (billPayment: QuickBooksWebhookResponse): string[] => {
  const billPaymentIds = new Set<string>();
  const quickBooksAccountId = process.env.NEXT_PRIVATE_QUICK_BOOKS_ACCOUNT_ID;

  if (isLegacyWebhookPayload(billPayment)) {
    for (const event of billPayment.eventNotifications) {
      if (event.realmId !== quickBooksAccountId) {
        logger.info(`<quickBooksBillPaymentWebhook> Skipping event for realmId: ${event.realmId}`);
        continue;
      }

      for (const entity of event.dataChangeEvent.entities) {
        if (
          entity.operation !== QUICK_BOOKS_CREATE_OPERATION ||
          entity.name !== QUICK_BOOKS_BILL_PAYMENT_ENTITY
        ) {
          logger.info(
            `<quickBooksBillPaymentWebhook> Skipping non-create bill payment event for entity ID: ${entity.id}`,
          );
          continue;
        }

        billPaymentIds.add(entity.id);
      }
    }

    return Array.from(billPaymentIds);
  }

  for (const event of billPayment) {
    if (event.intuitaccountid !== quickBooksAccountId) {
      logger.info(
        `<quickBooksBillPaymentWebhook> Skipping CloudEvent for intuitaccountid: ${event.intuitaccountid}`,
      );
      continue;
    }

    if (event.type !== QUICK_BOOKS_BILL_PAYMENT_CLOUD_EVENT) {
      logger.info(
        `<quickBooksBillPaymentWebhook> Skipping unsupported CloudEvent type: ${event.type}`,
      );
      continue;
    }

    billPaymentIds.add(event.intuitentityid);
  }

  return Array.from(billPaymentIds);
};

const isLegacyWebhookPayload = (
  billPayment: QuickBooksWebhookResponse,
): billPayment is QuickBooksLegacyWebhookResponse => {
  return 'eventNotifications' in billPayment;
};

const handleBillPaymentCreationEvent = async (billPaymentId: string): Promise<void> => {
  const { createTaiBillPayment } = taiApiHelpers();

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
  const shipmentIds: number[] = [];

  if (!internalVendor) {
    logger.warn(
      `<handleBillPaymentCreationEvent> - No internal vendor found for QB Vendor ID: ${qbBillPayment?.VendorRef?.value}`,
    );
    return;
  }

  for (const line of qbBillPayment?.Line || []) {
    const internalBill = await getInternalBillByQBTxnId({
      qbTxnId: line.LinkedTxn?.[0]?.TxnId || '',
    });

    if (!internalBill) {
      logger.warn(
        `<handleBillPaymentCreationEvent> - No internal bill found for QB transaction ID: ${line.LinkedTxn?.[0]?.TxnId}`,
      );
      continue;
    }

    const qbPayment = await getQBPaymentByQBIdAndInternalBillId(qbBillPayment?.Id, internalBill.id);

    if (qbPayment) {
      logger.info(
        `<handleBillPaymentCreationEvent> - QB Payment with ID ${qbPayment.qbPaymentId} already exists in the database, skipping creation`,
      );
      continue;
    }
    const isVendorCredit = line.LinkedTxn?.[0]?.TxnType === 'VendorCredit';
    const lineAmount = isVendorCredit ? -line.Amount : line.Amount;

    await updateInternalBill({
      updateBody: {
        totalAmountApplied: roundToTwoDigitsAfterComma(
          lineAmount + internalBill.totalAmountApplied,
        ),
      },
      id: internalBill.id,
    });

    shipmentIds.push(internalBill.rawTaiBill.shipmentId);

    const id = await createInternalQBBillPayment({
      qbPaymentId: qbBillPayment?.Id,
      qbBillId: line.LinkedTxn?.[0]?.TxnId,
      billId: internalBill?.id,
      amount: lineAmount,
      paymentDate: qbBillPayment?.TxnDate,
      type: qbBillPayment?.PayType,
      rawQBPayment: qbBillPayment,
    });
    taiBillPaymentLineItems.push({
      billId: internalBill.taiBillId,
      amountApplied: lineAmount || 0,
    });
    internalLineItems.push({
      id,
      taiBillId: internalBill.taiBillId,
      amountApplied: lineAmount || 0,
      shipmentId: internalBill.rawTaiBill.shipmentId,
    });
  }
  // Replace check type if it is "Check" to "ACH"
  const checkType =
    qbBillPayment.PayType === TaiBillPaymentCheckTypes.Check
      ? TaiBillPaymentCheckTypes.ACH
      : TaiBillPaymentCheckTypes.CreditCard;

  await createTaiBillPayment({
    vendorType: internalVendor.type as TaiBillPaymentVendorTypes,
    lineItems: taiBillPaymentLineItems,
    vendorId: internalVendor?.taiId,
    checkDate: qbBillPayment.TxnDate,
    checkType,
    checkMemo: shipmentIds.join(','),
    checkRef: qbBillPayment.DocNumber,
    generalLedgerAccountId: TAI_GENERAL_LEDGER_ACCOUNT_ID,
  });

  await updateInternalQbPaymentsWithTaiIds(internalLineItems, billPaymentId);
};

const updateInternalQbPaymentsWithTaiIds = async (
  internalLineItems: {
    id: number;
    taiBillId: number;
    amountApplied: number;
    shipmentId: number;
  }[],
  qbBillPaymentId: string,
): Promise<void> => {
  const { syncTaiBillPayment, getTaiBillPaymentsByShipmentId } = taiApiHelpers();
  try {
    for (const item of internalLineItems) {
      const shipmentBillPayments = await getTaiBillPaymentsByShipmentId(item.shipmentId);

      const shipmentBillPayment = shipmentBillPayments.find((bp) =>
        bp.lineItems.some(
          (lli) => lli.billId === item.taiBillId && lli.amountApplied === item.amountApplied,
        ),
      );

      if (!shipmentBillPayments.length || !shipmentBillPayment) {
        logger.warn(
          `<updateInternalQbPaymentsWithTaiIds> - No matching bill payments found for TAI Bill ID: ${item.taiBillId} and amountApplied: ${item.amountApplied}`,
        );
        continue;
      }

      await Promise.all([
        updateInternalQBBillPayment(item.id, {
          taiBillPaymentId: shipmentBillPayment.billPaymentId,
        }),
        syncTaiBillPayment({
          billPaymentId: shipmentBillPayment.billPaymentId,
          transactionId: `FR-${qbBillPaymentId}`,
        }),
      ]);
    }
  } catch (error) {
    logger.error(`<updateInternalQbPaymentsWithTaiIds> - error`, { error });
  }
};
