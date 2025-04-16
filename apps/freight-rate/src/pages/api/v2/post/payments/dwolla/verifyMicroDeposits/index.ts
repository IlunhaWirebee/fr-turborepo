import { Auth0_TokenUserData } from '@/@types/main';
import { INVALID_STATE_CODE, TOO_MANY_ATTEMPTS_MESSAGE, VERIFIED_MD } from '@/constants/dwolla';
import { authHelpers } from '@/lib/authHelpers';
import {
  getDwollaApiAccessToken,
  getFundingSourceById,
  verifyMicroDeposits,
} from '@/lib/dwollaApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { dwollaCustomers, dwollaFundingSource } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { fundingSourceId, microDeposit1, microDeposit2 } = req.body;

  try {
    const { authMiddleware } = authHelpers();

    logger.info('Verify dwolla micro deposit', req.body);

    if (!fundingSourceId || !microDeposit1 || !microDeposit2) {
      return res.status(400).json({ error: 'Missing required fields', success: false });
    }

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    let dwollaFRCustomer = await db
      .select()
      .from(dwollaCustomers)
      .where(eq(dwollaCustomers.companyId, userData.customerId));

    const dwollaCustomerFrCompanyId = dwollaFRCustomer[0].companyId;

    if (dwollaCustomerFrCompanyId !== userData.customerId) {
      return res.status(400).json({ error: 'Unauthorized', success: false });
    }

    const dwollaAccessToken = await getDwollaApiAccessToken();

    await verifyMicroDeposits(fundingSourceId, microDeposit1, microDeposit2, dwollaAccessToken);

    const dwollaFoundingSourceItem = await getFundingSourceById(fundingSourceId, dwollaAccessToken);

    await db
      .update(dwollaFundingSource)
      .set({
        microDepositStatus: VERIFIED_MD,
        status: dwollaFoundingSourceItem.status,
      })
      .where(eq(dwollaFundingSource.fundingSourceId, fundingSourceId));

    logger.info('Dwolla micro deposit verified');

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Verify dwolla micro deposit error', error);

    if (error?.response?.data?.message) {
      await removeFoundingSourceIfItNeeded(fundingSourceId, error?.response?.data);
      return res.status(200).json({ error: error?.response?.data, success: false });
    }
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const removeFoundingSourceIfItNeeded = async (fundingSourceId: string, errorBody: any) => {
  if (errorBody?.code !== INVALID_STATE_CODE && errorBody?.message !== TOO_MANY_ATTEMPTS_MESSAGE) {
    return;
  }
  logger.error('Delete dwolla dwollaFundingSource after 3 unsuccessful attempts', {
    fundingSourceId,
    ...errorBody,
  });
  await db
    .delete(dwollaFundingSource)
    .where(eq(dwollaFundingSource.fundingSourceId, fundingSourceId));
};
