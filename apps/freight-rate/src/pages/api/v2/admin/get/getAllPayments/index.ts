import { Auth0_TokenUserData } from '@/@types/main';
import { PaymentStatuses } from '@/features/AdminPortal/AllPaymentsFeature/constants';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { extraCharges, shipments, shipmentTransactions, user } from '@/server/db/schema';
import { and, eq, gt, inArray, isNotNull, isNull, like, ne, or, sql } from 'drizzle-orm';
import { alias, union, unionAll } from 'drizzle-orm/mysql-core';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { page, perPage, search, filterBy } = req.query;

    const _perPage = perPage ? Number(perPage) : 10;
    const _page = page ? Number(page) : 1;

    const filterByStatus = filterBy ? filterBy : PaymentStatuses.All;

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData?.isGodUser !== 'true') {
      return res.status(403).json({ error: 'Forbidden', success: false });
    }

    // define search queries
    const searchQuery = search
      ? or(
          like(shipmentTransactions.companyId, `%${search}%`),
          like(shipmentTransactions.shipmentId, `%${search}%`),
          inArray(
            shipmentTransactions.companyId,
            db
              .select({ id: user.customerId })
              .from(user)
              .where(like(user.companyName, `%${search}%`)),
          ),
        )
      : undefined;
    const extraChargeSearchQuery = search
      ? or(
          like(extraCharges.companyId, `%${search}%`),
          like(extraCharges.shipmentId, `%${search}%`),
          inArray(
            extraCharges.companyId,
            db
              .select({ id: user.customerId })
              .from(user)
              .where(like(user.companyName, `%${search}%`)),
          ),
        )
      : undefined;

    // define where conditions
    const stripeDoneTransactionWhere = and(
      searchQuery,
      isNull(shipmentTransactions.dwollaFoundingSourceId),
      or(
        isNull(shipmentTransactions.isPaymentFromTai),
        eq(shipmentTransactions.isPaymentFromTai, false),
      ),

      isNull(shipmentTransactions.bankAccountType),
      eq(shipmentTransactions.totalRefunded, 0),
    );
    const stripeDoneACHTransactionWhere = and(
      searchQuery,
      isNull(shipmentTransactions.dwollaFoundingSourceId),
      or(
        isNull(shipmentTransactions.isPaymentFromTai),
        eq(shipmentTransactions.isPaymentFromTai, false),
      ),
      isNotNull(shipmentTransactions.bankAccountType),
      eq(shipmentTransactions.status, PaymentStatuses.Paid),
      eq(shipmentTransactions.totalRefunded, 0),
    );
    const stripePendingACHTransactionWhere = and(
      searchQuery,
      isNull(shipmentTransactions.dwollaFoundingSourceId),
      or(
        isNull(shipmentTransactions.isPaymentFromTai),
        eq(shipmentTransactions.isPaymentFromTai, false),
      ),
      isNotNull(shipmentTransactions.bankAccountType),
      eq(shipmentTransactions.totalRefunded, 0),
      eq(shipmentTransactions.status, PaymentStatuses.Pending),
    );
    const stripeCardRefundedTransactionWhere = and(
      isNull(shipmentTransactions.dwollaFoundingSourceId),
      or(
        isNull(shipmentTransactions.isPaymentFromTai),
        eq(shipmentTransactions.isPaymentFromTai, false),
      ),
      gt(shipmentTransactions.totalRefunded, 0),
      eq(shipmentTransactions.method, 'card'),
      searchQuery,
    );
    const stripeACHRefundedTransactionWhere = and(
      isNull(shipmentTransactions.dwollaFoundingSourceId),
      or(
        isNull(shipmentTransactions.isPaymentFromTai),
        eq(shipmentTransactions.isPaymentFromTai, false),
      ),
      gt(shipmentTransactions.totalRefunded, 0),
      ne(shipmentTransactions.method, 'card'),
      searchQuery,
    );
    const stripeFailedTransactionWhere = and(
      searchQuery,
      isNull(shipmentTransactions.dwollaFoundingSourceId),
      or(
        isNull(shipmentTransactions.isPaymentFromTai),
        eq(shipmentTransactions.isPaymentFromTai, false),
      ),
      isNotNull(shipmentTransactions.bankAccountType),
      eq(shipmentTransactions.totalRefunded, 0),
      eq(shipmentTransactions.status, PaymentStatuses.Failed),
    );

    const dwollaDoneTransactionWhere = and(
      searchQuery,
      filterByStatus === PaymentStatuses.Paid
        ? eq(shipmentTransactions.status, PaymentStatuses.Processed)
        : filterByStatus !== PaymentStatuses.All
        ? eq(shipmentTransactions.status, filterByStatus as string)
        : undefined,

      isNotNull(shipmentTransactions.dwollaFoundingSourceId),
      or(
        isNull(shipmentTransactions.isPaymentFromTai),
        eq(shipmentTransactions.isPaymentFromTai, false),
      ),
    );
    const TAIDoneTransactionWhere = and(
      searchQuery,
      eq(shipmentTransactions.isPaymentFromTai, true),
    );

    const extraChargeWhere = and(extraChargeSearchQuery, eq(extraCharges.status, 'Pending'));

    // define count queries for paid and unpaid transactions
    const paidCountWhere = and(
      searchQuery,
      filterByStatus === PaymentStatuses.Paid
        ? or(
            eq(shipmentTransactions.status, PaymentStatuses.Processed),
            and(
              isNull(shipmentTransactions.dwollaFoundingSourceId),
              or(
                isNull(shipmentTransactions.isPaymentFromTai),
                eq(shipmentTransactions.isPaymentFromTai, false),
              ),
              eq(shipmentTransactions.totalRefunded, 0),
            ),
            eq(shipmentTransactions.isPaymentFromTai, true),
          )
        : filterByStatus === PaymentStatuses.Refunded
        ? and(
            isNull(shipmentTransactions.dwollaFoundingSourceId),
            or(
              isNull(shipmentTransactions.isPaymentFromTai),
              eq(shipmentTransactions.isPaymentFromTai, false),
            ),
            gt(shipmentTransactions.totalRefunded, 0),
          )
        : filterByStatus === PaymentStatuses.Cancelled ||
          filterByStatus === PaymentStatuses.Pending ||
          filterByStatus === PaymentStatuses.Failed
        ? and(eq(shipmentTransactions.status, filterByStatus as string))
        : undefined,
    );

    const paidTransactions = db
      .select({ count: sql<number>`count(*)` })
      .from(shipmentTransactions)
      .where(paidCountWhere);
    const unpaidTransaction = db
      .select({ count: sql<number>`count(*)` })
      .from(extraCharges)
      .where(extraChargeWhere);

    const companyUser = alias(user, 'companyUser');
    const paidByUser = alias(user, 'paidByUser');

    const selectQueryMainBody = {
      companyId: shipmentTransactions.companyId,
      shipmentId: shipmentTransactions.shipmentId,
      amount: shipmentTransactions.totalAmount,
      refundedAmount: shipmentTransactions.totalRefunded,
      transactionId: shipmentTransactions.transactionId,
      createdAt: shipmentTransactions.createdAt,
      companyName: companyUser.companyName,
      shipmentStatus: sql<string>`COALESCE(${shipments.taiStatus}, ${shipments.status})`,
      paidByName: sql<string>`
  COALESCE(
    CONCAT(${paidByUser.firstName}, ' ', ${paidByUser.lastName}),
    CONCAT(${companyUser.firstName}, ' ', ${companyUser.lastName})
  )
`,
    };

    const unionSelectsPaidQueries = [
      db
        .select({
          ...selectQueryMainBody,
          status: sql<string>`'Paid'`,
          paymentProcessor: sql<string>`'Stripe Card'`,
        })
        .from(shipmentTransactions)
        .leftJoin(companyUser, eq(companyUser.customerId, shipmentTransactions.companyId))
        .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
        .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
        .where(stripeDoneTransactionWhere),
      db
        .select({
          ...selectQueryMainBody,
          status: sql<string>`'Paid'`,
          paymentProcessor: sql<string>`'Stripe ACH'`,
        })
        .from(shipmentTransactions)
        .leftJoin(companyUser, eq(companyUser.customerId, shipmentTransactions.companyId))
        .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
        .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
        .where(stripeDoneACHTransactionWhere),
      db
        .select({
          ...selectQueryMainBody,
          status: sql<string>`'Paid'`,
          paymentProcessor: sql<string>`'TAI'`,
        })
        .from(shipmentTransactions)
        .leftJoin(companyUser, eq(companyUser.customerId, shipmentTransactions.companyId))
        .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
        .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
        .where(TAIDoneTransactionWhere),
      db
        .select({
          ...selectQueryMainBody,
          status: sql<string>`'Paid'`,
          paymentProcessor: sql<string>`'Dwolla'`,
        })
        .from(shipmentTransactions)
        .leftJoin(companyUser, eq(companyUser.customerId, shipmentTransactions.companyId))
        .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
        .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
        .where(dwollaDoneTransactionWhere),
    ];
    let selectQuery: any;
    let allTransactionsQuery: any[] = [];
    let pendingTransactionsQuery: any[] = [];
    let refundedTransactionsQuery: any[] = [];

    if (filterByStatus === PaymentStatuses.Refunded) {
      // @ts-ignore
      refundedTransactionsQuery = [
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Refunded'`,
            paymentProcessor: sql<string>`'Stripe Card'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripeCardRefundedTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Refunded'`,
            paymentProcessor: sql<string>`'Stripe ACH'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripeACHRefundedTransactionWhere),
      ];
    }
    if (filterByStatus === PaymentStatuses.Cancelled) {
      // @ts-ignore
      selectQuery = db
        .select({
          ...selectQueryMainBody,
          status: sql<string>`'Cancelled'`,
          paymentProcessor: sql<string>`'Dwolla'`,
        })

        .from(shipmentTransactions)
        .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
        .leftJoin(
          companyUser,
          and(
            eq(shipmentTransactions.companyId, companyUser.customerId),
            eq(companyUser.isMainUser, 'true'),
          ),
        )
        .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
        .where(dwollaDoneTransactionWhere);
    }
    if (filterByStatus === PaymentStatuses.Failed) {
      // @ts-ignore
      selectQuery = db
        .select({
          ...selectQueryMainBody,
          status: sql<string>`'Failed'`,
          paymentProcessor: sql<string>`'Stripe ACH'`,
        })

        .from(shipmentTransactions)
        .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
        .leftJoin(
          companyUser,
          and(
            eq(shipmentTransactions.companyId, companyUser.customerId),
            eq(companyUser.isMainUser, 'true'),
          ),
        )
        .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
        .where(stripeFailedTransactionWhere);
    }
    if (filterByStatus === PaymentStatuses.Pending) {
      // @ts-ignore
      pendingTransactionsQuery = [
        db
          .select({
            ...selectQueryMainBody,
            status: shipmentTransactions.status,
            paymentProcessor: sql<string>`'Dwolla'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(dwollaDoneTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: shipmentTransactions.status,
            paymentProcessor: sql<string>`'Stripe ACH'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripePendingACHTransactionWhere),
      ];
    }
    if (filterByStatus === PaymentStatuses.Unpaid) {
      // @ts-ignore
      selectQuery = db
        .select({
          companyId: extraCharges.companyId,
          shipmentId: extraCharges.shipmentId,
          amount: extraCharges.additionalCharge,
          status: sql<string>`'Unpaid'`,
          refundedAmount: sql<number>`'0'`,
          transactionId: extraCharges.transactionId,
          paymentProcessor: sql<string>`''`,
          createdAt: extraCharges.createdAt,
          companyName: companyUser.companyName,
          shipmentStatus: sql<string>`COALESCE(${shipments.taiStatus}, ${shipments.status})`,
          paidByName: sql<string>`''`,
        })
        .from(extraCharges)
        .leftJoin(
          companyUser,
          and(
            eq(extraCharges.companyId, companyUser.customerId),
            eq(companyUser.isMainUser, 'true'),
          ),
        )
        .leftJoin(shipments, eq(shipments.shipmentId, extraCharges.shipmentId))
        .where(extraChargeWhere);
    }
    if (filterByStatus === PaymentStatuses.All) {
      allTransactionsQuery = [
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Paid'`,
            paymentProcessor: sql<string>`'Stripe Card'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripeDoneTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Paid'`,
            paymentProcessor: sql<string>`'Stripe ACH'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripeDoneACHTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Pending'`,
            paymentProcessor: sql<string>`'Stripe ACH'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripePendingACHTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Paid'`,
            paymentProcessor: sql<string>`'TAI'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(TAIDoneTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: shipmentTransactions.status,
            paymentProcessor: sql<string>`'Dwolla'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(dwollaDoneTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Refunded'`,
            paymentProcessor: sql<string>`'Stripe Card'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripeCardRefundedTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Refunded'`,
            paymentProcessor: sql<string>`'Stripe ACH'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripeACHRefundedTransactionWhere),
        db
          .select({
            ...selectQueryMainBody,
            status: sql<string>`'Failed'`,
            paymentProcessor: sql<string>`'Stripe ACH'`,
          })
          .from(shipmentTransactions)
          .leftJoin(
            companyUser,
            and(
              eq(shipmentTransactions.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(paidByUser, eq(paidByUser.auth0UserId, shipmentTransactions.paidByAuth0UserId))
          .leftJoin(shipments, eq(shipments.shipmentId, shipmentTransactions.shipmentId))
          .where(stripeFailedTransactionWhere),
        db
          .select({
            companyId: extraCharges.companyId,
            shipmentId: extraCharges.shipmentId,
            amount: extraCharges.additionalCharge,
            refundedAmount: sql<number>`'0'`,
            transactionId: extraCharges.transactionId,
            createdAt: extraCharges.createdAt,
            companyName: companyUser.companyName,
            shipmentStatus: sql<string>`COALESCE(${shipments.taiStatus}, ${shipments.status})`,
            paidByName: sql<string>`''`,
            status: sql<string>`'Unpaid'`,
            paymentProcessor: sql<string>`''`,
          })
          .from(extraCharges)
          .leftJoin(
            companyUser,
            and(
              eq(extraCharges.companyId, companyUser.customerId),
              eq(companyUser.isMainUser, 'true'),
            ),
          )
          .leftJoin(shipments, eq(shipments.shipmentId, extraCharges.shipmentId))
          .where(extraChargeWhere),
      ];
    }

    const [data, total] = await Promise.all([
      filterByStatus === PaymentStatuses.All
        ? union(...(allTransactionsQuery as [any, any, ...any]))
            .orderBy(sql`created_at DESC`)
            .limit(_perPage)
            .offset(_page ? _page * _perPage - _perPage : 0)
        : filterByStatus === PaymentStatuses.Paid
        ? union(...(unionSelectsPaidQueries as [any, any, ...any]))
            .orderBy(sql`created_at DESC`)
            .limit(_perPage)
            .offset(_page ? _page * _perPage - _perPage : 0)
        : filterByStatus === PaymentStatuses.Pending
        ? union(...(pendingTransactionsQuery as [any, any, ...any]))
            .orderBy(sql`created_at DESC`)
            .limit(_perPage)
            .offset(_page ? _page * _perPage - _perPage : 0)
        : filterByStatus === PaymentStatuses.Refunded
        ? union(...(refundedTransactionsQuery as [any, any, ...any]))
            .orderBy(sql`created_at DESC`)
            .limit(_perPage)
            .offset(_page ? _page * _perPage - _perPage : 0)
        : selectQuery
            .orderBy(sql`created_at DESC`)
            .limit(_perPage)
            .offset(_page ? _page * _perPage - _perPage : 0),
      filterByStatus === PaymentStatuses.All
        ? unionAll(paidTransactions, unpaidTransaction)
        : filterByStatus === PaymentStatuses.Unpaid
        ? unpaidTransaction
        : paidTransactions,
    ]);

    const totalSum = total.reduce((acc, item) => {
      return parseInt(`${item.count}`) + acc;
    }, 0);

    const lastPage = Math.ceil(totalSum / _perPage);

    return res.status(200).json({
      success: true,
      page,
      perPage: _perPage,
      lastPage,
      data,
      searchParams: { lastPage, page, perPage: _perPage, search, filterBy: filterByStatus },
    });
  } catch (error: any) {
    console.log('error', error);
    logger.error('error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
