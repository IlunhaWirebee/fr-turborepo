import { db } from '@/server/db';
import { resetUserPassword } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { token } = request.body;
    const resetPasswordData = await db
      .select()
      .from(resetUserPassword)
      .limit(1)
      .where(eq(resetUserPassword.token, token));

    if (resetPasswordData.length === 0) {
      return response
        .status(200)
        .json({ error: 'Token not found', errorCode: 'expired', success: false });
    }

    // expired at 1 day
    const expiredAt = new Date(resetPasswordData[0]?.expiredAt as Date);

    if (expiredAt < new Date()) {
      return response
        .status(200)
        .json({ error: 'Token expired', errorCode: 'expired', success: false });
    }

    // await db.update(resetUserPassword).set({ token: null }).where(eq(resetUserPassword.id, resetPasswordData[0].id));

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Confirm reset password error', error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
