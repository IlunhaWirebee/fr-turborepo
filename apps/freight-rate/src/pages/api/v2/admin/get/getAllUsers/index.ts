import { Auth0_TokenUserData } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { user } from '@/server/db/schema';
import { inArray } from 'drizzle-orm';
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
    const { getAuth0Token, getAllAuth0Users } = authHelpers();

    const [userData, tokenResponse]: [Auth0_TokenUserData, { data: { access_token: string } }] =
      await Promise.all([authMiddleware(req, res), getAuth0Token()]);

    if (userData?.isGodUser !== 'true') {
      return res.status(403).json({ error: 'Forbidden', success: false });
    }
    const { access_token } = tokenResponse.data;

    function validateSearch(input: string) {
      // Regular expression to check if the input is a company ID (only digits)
      const companyIdRegex = /^\d+$/;

      // Regular expression to check if the input is an email (contains an @ symbol)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (companyIdRegex.test(input)) {
        return 'companyId';
      } else if (emailRegex.test(input)) {
        return 'email';
      } else {
        return 'companyName';
      }
    }

    const searchBy = validateSearch(search as string);

    const { users, length, limit, total } = await getAllAuth0Users(
      access_token,
      _perPage,
      _page,
      (search as string) ?? '',
      searchBy,
    );
    const internalUsers = await db.query.user.findMany({
      where: inArray(
        user.auth0UserId,
        users.map((u) => u.user_id),
      ),
    });

    const lastPage = Math.ceil(total / limit);

    return res
      .status(200)
      .json({ success: true, users, internalUsers, length, limit, lastPage, search });
  } catch (error: any) {
    logger.error('error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
