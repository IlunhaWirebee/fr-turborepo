import { Auth0_TokenUserData } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { quoteItems } from '@/server/db/schema';
import { and, isNull, like, or, sql } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { page, perPage, search } = req.query;

    const _perPage = perPage ? Number(perPage) : 10;
    const _page = page ? Number(page) : 1;

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData?.isGodUser !== 'true') {
      return res.status(403).json({ error: 'Forbidden', success: false });
    }

    const where = and(
      search
        ? or(like(quoteItems.companyId, `%${search}%`), like(quoteItems.staffId, `%${search}%`))
        : undefined,
      isNull(quoteItems.shipmentId),
    );

    const [data, total] = await Promise.all([
      db.query.quoteItems.findMany({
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
        where,
        limit: _perPage,
        offset: _page ? _page * _perPage - _perPage : 0,
      }),

      db
        .select({ count: sql<number>`count(*)` })
        .from(quoteItems)
        .where(where),
    ]);

    const lastPage = Math.ceil(total[0].count / _perPage);

    return res.status(200).json({
      success: true,
      page,
      perPage: _perPage,
      lastPage,
      data,
      searchParams: { lastPage, page, perPage: _perPage, search },
    });
  } catch (error: any) {
    logger.error('error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
