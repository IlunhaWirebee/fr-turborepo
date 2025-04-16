import { Auth0_TokenUserData } from '@/@types/main';
import { logger } from '@/lib/services/logsApiProvider';
import {
  getShipmentsListWithCorrectPaymentStatuses,
  getShipmentsListWithStops,
} from '@/lib/api-helpers/shipments';
import { db } from '@/server/db';
import { shipments, user } from '@/server/db/schema';
import { and, desc, inArray, like, or, sql } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { page, perPage, search, filterBy } = req.query;

    const _perPage = perPage ? Number(perPage) : 10;
    const _page = page ? Number(page) : 1;

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData?.isGodUser !== 'true') {
      return res.status(403).json({ error: 'Forbidden', success: false });
    }

    const where = and(
      search
        ? or(
            like(shipments.companyId, `%${search}%`),
            like(shipments.shipmentId, `%${search}%`),
            inArray(
              shipments.companyId,
              db
                .select({ id: user.customerId })
                .from(user)
                .where(like(user.companyName, `%${search}%`)),
            ),
          )
        : undefined,

      filterBy && filterBy !== 'all'
        ? like(shipments.status, `%${filterBy}%` as string)
        : undefined,
    );

    const [data, total] = await Promise.all([
      db.query.shipments.findMany({
        with: {
          itemCatalog: {
            columns: {
              packaging: true,
              quantity: true,
              weight: true,
            },
          },
          shipmentStops: {
            columns: {
              city: true,
              state: true,
              zipCode: true,
              stopType: true,
            },
          },
          users: {
            columns: {
              companyName: true,
            },
          },
        },
        where,
        orderBy: [desc(shipments.shipmentId)],
        limit: _perPage,
        offset: _page ? _page * _perPage - _perPage : 0,
      }),

      db
        .select({ count: sql<number>`count(*)` })
        .from(shipments)
        .where(where),
    ]);

    const shipmentsListWithCorrectPaymentStatus = getShipmentsListWithCorrectPaymentStatuses(data);

    const listWithStops = getShipmentsListWithStops(shipmentsListWithCorrectPaymentStatus);

    const lastPage = Math.ceil(total[0].count / _perPage);

    return res.status(200).json({
      success: true,
      page,
      perPage: _perPage,
      lastPage,
      data: listWithStops,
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
