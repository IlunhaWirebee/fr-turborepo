import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { deleteQuoteById } from '@/lib/api-helpers/quoteItems';
import { deleteItemCatalogByQuoteTableId } from '@/lib/api-helpers/itemCatalog';
import { deleteRateQuoteByQuoteTableId } from '@/lib/api-helpers/rateQuotes';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    await authMiddleware(req, res);

    await Promise.all([
      deleteQuoteById(id),
      deleteItemCatalogByQuoteTableId(id),
      deleteRateQuoteByQuoteTableId(id),
    ]);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Delete item quote error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
