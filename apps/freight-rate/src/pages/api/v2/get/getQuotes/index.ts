import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { quoteItems } from '@/server/db/schema';
import { and, eq, isNull } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;

    const quotes = await db.query.quoteItems.findMany({
      with: {
        itemCatalog: {
          columns: {
            packaging: true,
            quantity: true,
            weight: true,
          },
        },
        rateQuotes: {
          columns: {
            carrierName: true,
            priceTotal: true,
            carrierSCAC: true,
          },
        },
      },
      where: and(isNull(quoteItems.shipmentId), eq(quoteItems.companyId, companyId)),
    });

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
