import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { getQuoteItemWithItemCatalogByQuoteId } from '@/lib/api-helpers/quoteItems';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  const quoteId = req.query.id;

  if (req.method !== 'GET' || !quoteId) {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    await authMiddleware(req, res);

    const quote = await getQuoteItemWithItemCatalogByQuoteId(parseInt(quoteId as string));

    return res.status(200).json({ success: true, quote: quote });
  } catch (error: any) {
    logger.error('Get quote error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
