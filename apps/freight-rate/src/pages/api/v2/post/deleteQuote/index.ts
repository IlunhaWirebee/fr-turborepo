import { db } from '@/server/db';
import { itemCatalog, quoteItems, rateQuotes } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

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
      db.delete(quoteItems).where(eq(quoteItems.id, id)),
      db.delete(itemCatalog).where(eq(itemCatalog.quoteTableId, id)),
      db.delete(rateQuotes).where(eq(rateQuotes.quoteTableId, id)),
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
