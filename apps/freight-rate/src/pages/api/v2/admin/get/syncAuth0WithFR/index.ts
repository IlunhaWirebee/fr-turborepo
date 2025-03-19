import { Auth0_UserProfileType } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { user } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { authorization } = req.headers;

  try {
    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    const { getAuth0Token } = authHelpers();
    let numbersOfPages = 0;
    const tokenResponse: { data: { access_token: string } } = await getAuth0Token();

    const { access_token } = tokenResponse.data;
    const { total } = await getAuth0Users(1, access_token);

    numbersOfPages = Math.ceil(total / 100);

    for (let i = 1; i <= numbersOfPages; i++) {
      const { users } = await getAuth0Users(i, access_token);
      await Promise.all(
        users.map(async (userData) => {
          const frUser = await db.select().from(user).where(eq(user.auth0UserId, userData.user_id));
          if (!userData.user_metadata?.firstName) {
            return;
          }
          if (frUser.length) {
            await db
              .update(user)
              .set({
                email: userData.email,
                firstName: userData.user_metadata.firstName,
                lastName: userData.user_metadata.lastName,
                companyName: userData.user_metadata.companyName,
                officeNumber: userData.user_metadata?.officeNumber,
                mobileNumber: userData.user_metadata.mobileNumber,
                hubspotContactId: userData.user_metadata?.hubspotContactId,
                hubspotCompanyId: userData.user_metadata?.hubspotCompanyId,
                isAdminUser: userData.user_metadata?.isAdminUser,
                isMainUser: userData.user_metadata?.isMainUser,
                customerId: userData.user_metadata?.customerId,
                staffId: userData.user_metadata?.staffId,
                isGodUser: userData.user_metadata?.isGodUser,
              })
              .where(eq(user.auth0UserId, userData.user_id));
            return userData;
          }
          await db.insert(user).values({
            email: userData.email,
            login: userData.email,
            auth0UserId: userData.user_id,
            firstName: userData.user_metadata.firstName,
            lastName: userData.user_metadata.lastName,
            companyName: userData.user_metadata.companyName,
            officeNumber: userData.user_metadata?.officeNumber,
            mobileNumber: userData.user_metadata.mobileNumber,
            hubspotContactId: userData.user_metadata?.hubspotContactId,
            hubspotCompanyId: userData.user_metadata?.hubspotCompanyId,
            isAdminUser: userData.user_metadata?.isAdminUser,
            isMainUser: userData.user_metadata?.isMainUser,
            customerId: userData.user_metadata?.customerId,
            staffId: userData.user_metadata?.staffId,
            isGodUser: userData.user_metadata?.isGodUser,
          });

          return userData;
        }),
      );
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const getAuth0Users = async (
  page: number,
  access_token: string,
): Promise<{ users: Auth0_UserProfileType[]; length: number; limit: number; total: number }> => {
  const _perPage = 100;
  const { getAllAuth0Users } = authHelpers();

  const { users, length, limit, total } = await getAllAuth0Users(access_token, _perPage, page, '');
  logger.info('All users fetched length', { length });
  logger.info('All users fetched total', { total });

  return { users, length, limit, total };
};
