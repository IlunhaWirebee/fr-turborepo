import { DwollaBankAccount, IVerifiedRoutingNum } from '@/@types/Dwolla';
import { Auth0_TokenUserData } from '@/@types/main';
import { INITIATED_MD } from '@/constants/dwolla';
import { authHelpers } from '@/lib/authHelpers';
import {
  createDwollaFundingSource,
  createDwollaUnverifiedCustomers,
  extractFundingSourceId,
  getDwollaApiAccessToken,
  getDwollaCustomerByEmail,
  getFundingSourceById,
  initMicroDeposits,
} from '@/lib/dwollaApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { dwollaCustomers, dwollaFundingSource } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import * as Synapsefi from 'synapsenode';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(/, /)[0] : req.socket.remoteAddress;

  try {
    const { bankData }: { bankData: DwollaBankAccount } = req.body;
    const { authMiddleware } = authHelpers();

    logger.info('Create founding source', bankData);

    if (!bankData.accountNumber || !bankData.routingNumber || !bankData.type || !bankData.name) {
      return res.status(400).json({ error: 'Missing required fields', success: false });
    }
    let dwollaFRCustomer;

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const [dwollaFRCustomerData, dwollaAccessToken] = await Promise.all([
      db.select().from(dwollaCustomers).where(eq(dwollaCustomers.companyId, userData.customerId)),
      getDwollaApiAccessToken(),
    ]);

    dwollaFRCustomer = dwollaFRCustomerData;

    if (!dwollaFRCustomer.length) {
      const { firstName, lastName, businessName } =
        prepareNamesAccordingToDwollaValidation(userData);
      logger.info('firstName, lastName, businessName', { firstName, lastName, businessName });
      await createDwollaUnverifiedCustomers(
        {
          firstName,
          lastName,
          email: userData.email,
          ip: ip as string,
          businessName,
        },
        dwollaAccessToken,
      );
      const dwollaCustomer = await getDwollaCustomerByEmail(userData.email, dwollaAccessToken);

      const { insertId } = await db.insert(dwollaCustomers).values({
        companyId: userData.customerId,
        auth0UserId: userData.sub,
        staffId: userData.staffId,
        dwollaId: dwollaCustomer._embedded.customers[0].id,
        status: dwollaCustomer._embedded.customers[0].status,
        type: dwollaCustomer._embedded.customers[0].type,
      });

      dwollaFRCustomer = await db
        .select()
        .from(dwollaCustomers)
        .where(eq(dwollaCustomers.id, parseInt(insertId)));
    }
    const dwollaCustomerId = dwollaFRCustomer[0].dwollaId;
    const foundingSourceLink = await createDwollaFundingSource(
      dwollaCustomerId,
      bankData,
      dwollaAccessToken,
    );
    const fundingSourceId = extractFundingSourceId(foundingSourceLink);
    const microDeposits = await initMicroDeposits(fundingSourceId, dwollaAccessToken);

    const fundingSource = await getFundingSourceById(fundingSourceId, dwollaAccessToken);

    logger.info('Create founding source - microDeposits initiated', microDeposits);

    const bankDataResponse = await getBankAccountData(bankData.routingNumber, bankData.type);

    const accountNumberWithMask = `${'*'.repeat(4)} ${bankData.accountNumber.slice(-4)}`;

    await db.insert(dwollaFundingSource).values({
      companyId: userData.customerId,
      staffId: userData.staffId,
      type: bankData.type,
      name: bankData.name,
      bankName: bankDataResponse?.name || 'ACH payment method',
      accountNumber: accountNumberWithMask,
      bankLogoUrl: bankDataResponse?.logo,
      fundingSourceId: fundingSourceId,
      dwollaCustomerId: dwollaCustomerId,
      status: fundingSource.status,
      microDepositStatus: INITIATED_MD,
    });
    logger.info('Create founding source - added fs to freight rate db');

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Create founding source error', { error });

    if (error?.response?.data?.message) {
      logger.error('Create founding source error data', error?.response?.data);
      return res.status(500).json({ error: error?.response?.data, success: false });
    }
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const getBankAccountData = async (
  routingNumber: string,
  type: string,
): Promise<IVerifiedRoutingNum | null> => {
  const BANK_ACH_TYPE = 'ACH-US';
  try {
    const client = new Synapsefi.Client({
      client_id: process.env.NEXT_PRIVATE_SYNAPSEFI_CLIENT_ID,
      client_secret: process.env.NEXT_PRIVATE_SYNAPSEFI_SECRET_KEY,
      fingerprint: '',
      ip_address: '',
      isProduction: true,
    });
    const response = await client.verifyRoutingNumber({
      routing_num: routingNumber,
      type: BANK_ACH_TYPE,
    });
    return response.data;
  } catch (error: any) {
    logger.error('getBankAccountData', error);
    return null;
  }
};

const prepareNamesAccordingToDwollaValidation = (userData: Auth0_TokenUserData) => {
  const firstName = prepareDwollaName(userData.firstName);
  const lastName = prepareDwollaName(userData.lastName);
  const businessName = prepareDwollaName(userData.companyName, 255);

  return { firstName, lastName, businessName };
};

function prepareDwollaName(name: string, maxChar = 50) {
  // Remove special characters using a regular expression
  let validName = name.replace(/[^a-zA-Z]/g, '');

  // Ensure the name is maxChar characters or less
  if (validName.length > maxChar) {
    validName = validName.substring(0, maxChar);
  }

  return validName;
}
