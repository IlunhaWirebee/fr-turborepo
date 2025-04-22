import { db } from '@/server/db';
import { eq } from 'drizzle-orm';
import { serverErrorsConstants } from '@/constants/server';

export const apiDrizzleHelpers = () => {
  async function checkIfTokenExistsInDb(token: string, table: any) {
    const linkLifetimeTokenData = await db
      .select()
      .from(table)
      .limit(1)
      .where(eq(table.token, token));

    if (linkLifetimeTokenData.length === 0) {
      return {
        error: 'Token not found',
        errorCode: serverErrorsConstants.linkExpired,
        success: false,
      };
    }

    return { success: true, id: linkLifetimeTokenData[0]?.id };
  }
  async function saveLifetimeToken(email: string, token: string, table: any) {
    const emailResetData = await db.select().from(table).where(eq(table.email, email));

    if (emailResetData.length > 0) {
      await db
        .update(table)
        .set({
          email,
          token,
        })
        .where(eq(table.id, emailResetData[0].id));
      return;
    }

    await db.insert(table).values({
      email,
      token,
    });
  }
  async function clearLifetimeToken(id: number, table: any) {
    return await db.update(table).set({ token: null }).where(eq(table.id, id));
  }

  return { checkIfTokenExistsInDb, saveLifetimeToken, clearLifetimeToken };
};
