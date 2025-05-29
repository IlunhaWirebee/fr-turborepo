import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { getQuoteItemsWithItemCatalogAndRatesByCompanyId } from '@/lib/api-helpers/quoteItems';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;

    const quotes = await getQuoteItemsWithItemCatalogAndRatesByCompanyId(companyId);

    const quotesList = quotes.map((quote) => {
      return { ...quote, totalSell: quote.rateQuotes[0].priceTotal };
    });

    return res.status(200).json({ success: true, quotesList: quotesList });
  } catch (error: any) {
    logger.error('Get quotes error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
