import { db } from '@/server/db';
import { quoteItems } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    await authMiddleware(req, res);

    const { quoteId } = req.query;

    const quote = await db
      .select()
      .from(quoteItems)
      .where(eq(quoteItems.id, parseInt(quoteId as string)));

    return res.status(200).json({ success: true, isShipmentCreated: quote[0].shipmentId !== null });
  } catch (error: any) {
    logger.error('Error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
