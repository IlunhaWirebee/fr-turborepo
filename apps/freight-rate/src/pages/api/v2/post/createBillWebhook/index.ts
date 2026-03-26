import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { TaiLCPCarrier, TAIWebhookBill } from '@/@types/TAI';
import {
  createInternalBill,
  getInternalBillByTaiBillId,
  updateInternalBill,
} from '@/lib/api-helpers/bills';
import {
  createInternalVendor,
  getVendorById,
  getVendorByTaiVendorId,
} from '@/lib/api-helpers/vendors';
import { BillInsert } from '@/server/db/schema';
import {
  createQuickBooksBill,
  createQuickBooksVendor,
  queryVendorByCompanyName,
} from '@/lib/api-helpers/quickBooks';
import { taiApiHelpers } from '@/lib/taiApiHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const bill: TAIWebhookBill = req.body;
    logger.info('Received bill webhook', { bill: JSON.stringify(bill) });

    logger.info(
      `<createBillWebhook> Received bill webhook billId:${bill?.billId}, billNumber:${bill?.billNumber}`,
    );

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      logger.error(`<createBillWebhook> - Unauthorized`, {
        authorization,
        bill,
      });
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    await handleBillCreation(bill);
    logger.info(`<createBillWebhook> - Bill created successfully bill id:${bill?.billId}`);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error(`<createBillWebhook> - error: ${JSON.stringify(error?.message)}`, {
      billId: req.body?.billId,
      error: JSON.stringify(error),
    });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const handleBillCreation = async (bill: TAIWebhookBill): Promise<void> => {
  const existingBill = await getInternalBillByTaiBillId(bill.billId);

  if (existingBill) {
    logger.info(`<createBillWebhook> - Bill already exists, skipping`, {
      taiBillId: bill.billId,
      billId: existingBill.id,
      qbBillId: existingBill.qbBillId,
    });
    return;
  }

  let vendor = await getVendorByTaiVendorId(bill.vendor.vendorId);

  if (!vendor) {
    const vendorId = await createVendor({
      taiBill: bill,
    });
    vendor = await getVendorById(vendorId);
    logger.info(`<createBillWebhook> - Vendor created`, { vendor });
  }

  const internalBillBody = {
    taiBillId: bill.billId,
    qbBillId: null,
    taiVendorId: bill.vendor.vendorId,
    vendorId: vendor?.id,
    totalAmount: bill.totalAmount,
    totalAmountApplied: bill.totalAmountApplied,
    rawTaiBill: bill,
    taiBillNumber: bill.billNumber,
  };

  await createBill({
    internalBillBody,
    taiBill: bill,
    qbVendorId: vendor!.qbId!,
  });
};

const createBill = async ({
  internalBillBody,
  taiBill,
  qbVendorId,
}: {
  internalBillBody: BillInsert;
  taiBill: TAIWebhookBill;
  qbVendorId: string;
}) => {
  const existingBill = await getInternalBillByTaiBillId(taiBill.billId);

  if (existingBill) {
    logger.info(`<createBillWebhook> - Bill already exists before creation, skipping`, {
      taiBillId: taiBill.billId,
      billId: existingBill.id,
      qbBillId: existingBill.qbBillId,
    });
    return;
  }

  const { syncTaiBill, getTaiShipment } = taiApiHelpers();
  const shipment = await getTaiShipment(taiBill.shipmentId);

  const internalBillId = await createInternalBill({
    ...internalBillBody,
  });

  if (!internalBillId) {
    logger.error(`<createBillWebhook> - Failed to create internal bill`, {
      taiBillId: taiBill.billId,
      internalBillBody,
    });
    return;
  }
  // create bill in QuickBooks logic here
  const quickBooksBill = await createQuickBooksBill({
    amount: taiBill.totalAmount,
    vendorId: qbVendorId,
    taiBill,
    shipmentType: shipment?.shipmentType,
  });

  await updateInternalBill({
    updateBody: { qbBillId: quickBooksBill.Id },
    id: internalBillId,
  });

  await syncTaiBill({
    billId: taiBill.billId,
    transactionId: `FR-${quickBooksBill.Id}`,
  });
};

const createVendor = async ({ taiBill }: { taiBill: TAIWebhookBill }) => {
  const { getTaiLCPCarrierByCarrierMasterId } = taiApiHelpers();

  const [quickBooksVendor, taiLCPCarrier] = await Promise.all([
    queryVendorByCompanyName(taiBill.vendor.name),
    getTaiLCPCarrierByCarrierMasterId(taiBill.carrierMasterId),
  ]);

  const isCarrierVendor = taiBill.vendor.vendorType === TaiVendorType.Carrier;

  const internalVendorBody: any = {
    name: taiBill.vendor.name,
    taiId: taiBill.vendor.vendorId,
    qbId: null,
    type: taiBill.vendor.vendorType,
    phone: taiBill.vendor.phone,
  };

  if (quickBooksVendor) {
    internalVendorBody.qbId = quickBooksVendor.Id;
  } else {
    const vendorNetTerms = await getVendorNetTerms(taiBill, taiLCPCarrier);
    const qbVendor = await createQuickBooksVendor({
      displayName: taiBill.vendor.name,
      quickBooksTermsName: `Net ${vendorNetTerms}`,
      vendorPhone: taiLCPCarrier.carrierMasterInfo.phone,
      vendorAddress: {
        Line1:
          isCarrierVendor && taiLCPCarrier
            ? taiLCPCarrier.carrierMasterInfo.address.streetAddress
            : taiBill.vendor.remitToAddress?.streetAddress,
        City:
          isCarrierVendor && taiLCPCarrier
            ? taiLCPCarrier.carrierMasterInfo.address.city
            : taiBill.vendor.remitToAddress?.city,
        Country:
          isCarrierVendor && taiLCPCarrier
            ? taiLCPCarrier.carrierMasterInfo.address.country
            : taiBill.vendor.remitToAddress?.country,
        PostalCode:
          isCarrierVendor && taiLCPCarrier
            ? taiLCPCarrier.carrierMasterInfo.address.zipCode
            : taiBill.vendor.remitToAddress?.zipCode,
      },
      email: taiLCPCarrier?.remitPaymentAddress?.email,
    });
    internalVendorBody.qbId = qbVendor.Id;
    if (isCarrierVendor && taiLCPCarrier) {
      internalVendorBody.country = taiLCPCarrier.carrierMasterInfo.address.country;
      internalVendorBody.state = taiLCPCarrier.carrierMasterInfo.address.state;
      internalVendorBody.city = taiLCPCarrier.carrierMasterInfo.address.city;
      internalVendorBody.streetAddress = taiLCPCarrier.carrierMasterInfo.address.streetAddress;
      internalVendorBody.zipCode = taiLCPCarrier.carrierMasterInfo.address.zipCode;
    } else {
      internalVendorBody.country = taiBill.vendor.remitToAddress?.country;
      internalVendorBody.state = taiBill.vendor.remitToAddress?.state;
      internalVendorBody.city = taiBill.vendor.remitToAddress?.city;
      internalVendorBody.streetAddress = taiBill.vendor.remitToAddress?.streetAddress;
      internalVendorBody.zipCode = taiBill.vendor.remitToAddress?.zipCode;
    }
  }

  const vendorId = await createInternalVendor(internalVendorBody);
  return vendorId;
};

enum TaiVendorType {
  Carrier = 'Carrier',
  Organization = 'Organization',
}

const getVendorNetTerms = async (
  taiBill: TAIWebhookBill,
  taiLCPCarrier: TaiLCPCarrier,
): Promise<number> => {
  if (taiBill.vendor.vendorType === TaiVendorType.Carrier) {
    if (taiLCPCarrier.netTerms) {
      return taiLCPCarrier.netTerms;
    }
  }
  return 30;
};
