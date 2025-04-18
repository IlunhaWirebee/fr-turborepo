import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { getQuoteItemByQuoteId } from '@/lib/api-helpers/quoteItems';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { quoteId } = req.query;

  try {
    const { authMiddleware } = authHelpers();

    await authMiddleware(req, res);

    const quote = await getQuoteItemByQuoteId(parseInt(quoteId as string));

    return res.status(200).json({ success: true, isShipmentCreated: quote?.shipmentId !== null });
  } catch (error: any) {
    logger.error(`<checkIfShipmentCreated> by quote id: ${quoteId}`, error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
