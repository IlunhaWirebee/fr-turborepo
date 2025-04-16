import { Auth0_TokenUserData } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import {
  createDwollaTransfer,
  extractTransferId,
  getDwollaApiAccessToken,
} from '@/lib/dwollaApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { dwollaCustomers, dwollaFundingSource, shipmentTransactions } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const {
      fundingSourceId,
      amount,
      shipmentId,
      extraChargeId,
    }: { fundingSourceId: string; amount: number; shipmentId: number; extraChargeId?: number } =
      req.body;
    const { authMiddleware } = authHelpers();

    logger.info('Create dwolla transfer', req.body);

    if (!fundingSourceId) {
      return res.status(400).json({ error: 'Missing required fields', success: false });
    }

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    let dwollaFRCustomer;

    const [dwollaFRCustomerData, dwollaFRFoundingSource, dwollaAccessToken] = await Promise.all([
      db.select().from(dwollaCustomers).where(eq(dwollaCustomers.companyId, userData.customerId)),
      db
        .select()
        .from(dwollaFundingSource)
        .where(eq(dwollaFundingSource.fundingSourceId, fundingSourceId)),
      getDwollaApiAccessToken(),
    ]);
    dwollaFRCustomer = dwollaFRCustomerData;

    const dwollaCustomerFrCompanyId = dwollaFRCustomer[0].companyId;

    if (dwollaCustomerFrCompanyId !== userData.customerId) {
      return res.status(400).json({ error: 'Unauthorized', success: false });
    }

    const createdTransfer = await createDwollaTransfer(fundingSourceId, amount, dwollaAccessToken);
    const transactionId = extractTransferId(createdTransfer);

    const transactionBody = {
      companyId: userData.customerId,
      shipmentId,
      transactionId,
      transactionDate: new Date().toISOString(),
      method: 'ACH',
      totalAmount: amount,
      dwollaCustomerId: dwollaFRCustomer[0].dwollaId,
      dwollaFoundingSourceId: fundingSourceId,
      dwollaBankAccNum: dwollaFRFoundingSource[0].accountNumber,
      dwollaBankName: dwollaFRFoundingSource[0].bankName,
      dwollaBankType: dwollaFRFoundingSource[0].type,
      dwollaBankUrl: dwollaFRFoundingSource[0].bankLogoUrl,
      status: 'pending',
      extraChargeId,
    };

    await db.insert(shipmentTransactions).values(transactionBody);

    logger.info('Dwolla transfer created', { ...req.body, transactionId });
    return res.status(200).json({ success: true, transactionId });
  } catch (error: any) {
    logger.error('Dwolla create transfer error', error);

    if (error?.response?.data?.message) {
      logger.error('Dwolla create transfer error data', error?.response?.data);
      return res.status(500).json({ error: error?.response?.data?.message, success: false });
    }
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
