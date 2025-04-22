import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { itemCatalog } from '@/server/db/schema';
import { and, eq, isNull, like } from 'drizzle-orm';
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

    const { description } = req.query;

    if (!description) {
      return res.status(200).json({ success: true, itemCatalog: [] });
    }

    if (description === 'initial') {
      const itemCatalogData = await db
        .select()
        .from(itemCatalog)
        .where(
          and(
            eq(itemCatalog.companyId, companyId),
            isNull(itemCatalog.quoteLineItem),
            isNull(itemCatalog.shipmentTableId),
          ),
        );
      return res.status(200).json({ success: true, itemCatalog: itemCatalogData });
    }

    const itemCatalogData = await db
      .select()
      .from(itemCatalog)
      .where(
        and(
          eq(itemCatalog.companyId, companyId),
          like(itemCatalog.itemDescription, `%${description}%`),
          isNull(itemCatalog.quoteLineItem),
          isNull(itemCatalog.shipmentTableId),
        ),
      );

    return res.status(200).json({ success: true, itemCatalog: itemCatalogData });
  } catch (error: any) {
    logger.error('Get item catalog search error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
