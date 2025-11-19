import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { TAIWebhookBill } from '@/@types/TAI';
import { createInternalBill } from '@/lib/api-helpers/bills';
import {
  createInternalVendor,
  getVendorById,
  getVendorByTaiVendorId,
} from '@/lib/api-helpers/vendors';
import { BillInsert, VendorInsert } from '@/server/db/schema';
import {
  createQuickBooksBill,
  createQuickBooksVendor,
  queryVendorByCompanyName,
} from '@/lib/api-helpers/quickBooks';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const bill: TAIWebhookBill = req.body;

    logger.info(`<createBillWebhook> Received bill webhook`, { bill });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    // logger.info('<createBillWebhook> - bill created successfully', {
    //   shipmentId: bill.shipmentId,
    // });
    await handleBillCreation(bill);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error(`<createBillWebhook> - error`, {
      error: JSON.stringify(error),
      body: req.body,
    });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const handleBillCreation = async (bill: TAIWebhookBill): Promise<void> => {
  // Implement the logic to handle the bill creation here
  // For example, you might want to save the bill to your database

  let vendor = await getVendorByTaiVendorId(bill.vendor.vendorId);

  if (!vendor) {
    const body = {
      name: bill.vendor.name,
      taiId: bill.vendor.vendorId,
      qbId: null,
      type: bill.vendor.vendorType,
      country: bill.vendor.remitToAddress.country,
      state: bill.vendor.remitToAddress.state,
      city: bill.vendor.remitToAddress.city,
      streetAddress: bill.vendor.remitToAddress.streetAddress,
      zipCode: bill.vendor.remitToAddress.zipCode,
      phone: bill.vendor.phone,
    };

    const vendorId = await createVendor({
      internalVendorBody: body,
      taiBill: bill,
    });
    vendor = await getVendorById(vendorId);
  }

  const internalBillBody = {
    taiBillId: bill.billId,
    qbBillId: null,
    taiVendorId: bill.vendor.vendorId,
    vendorId: vendor?.id,
    totalAmount: bill.totalAmount,
    totalAmountApplied: bill.totalAmountApplied,
    rawTaiBill: bill,
  };

  await createBilling({
    internalBillBody,
    taiBill: bill,
    qbVendorId: vendor!.qbId!,
  });
};

const createBilling = async ({
  internalBillBody,
  taiBill,
  qbVendorId,
}: {
  internalBillBody: BillInsert;
  taiBill: TAIWebhookBill;
  qbVendorId: string;
}) => {
  // create bill in QuickBooks logic here
  const quickBooksBill = await createQuickBooksBill({
    amount: taiBill.totalAmount,
    vendorId: qbVendorId,
  });
  await createInternalBill({
    ...internalBillBody,
    qbBillId: quickBooksBill.Id,
  });
};

const createVendor = async ({
  internalVendorBody,
  taiBill,
}: {
  internalVendorBody: VendorInsert;
  taiBill: TAIWebhookBill;
}) => {
  const quickBooksVendor = await queryVendorByCompanyName(taiBill.vendor.name);

  if (quickBooksVendor) {
    internalVendorBody.qbId = quickBooksVendor.Id;
  } else {
    const qbVendor = await createQuickBooksVendor({
      displayName: taiBill.vendor.name,
    });
    internalVendorBody.qbId = qbVendor.Id;
  }

  const vendorId = await createInternalVendor(internalVendorBody);
  return vendorId;
};
