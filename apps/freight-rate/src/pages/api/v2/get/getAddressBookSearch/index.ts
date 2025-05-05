import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import {
  getAddressBookItemsByCompanyId,
  getAddressBookItemsByCompanyIdAndCompanyName,
} from '@/lib/api-helpers/addressBook';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { companyName } = req.query;

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;

    if (!companyName) {
      return res.status(200).json({ success: true, addressBookList: [] });
    }

    if (companyName === 'initial') {
      const addressBookData = await getAddressBookItemsByCompanyId(companyId);

      return res.status(200).json({ success: true, addressBookList: addressBookData });
    }

    const addressBookData = await getAddressBookItemsByCompanyIdAndCompanyName(
      companyId,
      companyName as string,
    );

    return res.status(200).json({ success: true, addressBookList: addressBookData });
  } catch (error: any) {
    logger.error(`<getAddressBookSearch> companyName error - ${companyName}`, error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
