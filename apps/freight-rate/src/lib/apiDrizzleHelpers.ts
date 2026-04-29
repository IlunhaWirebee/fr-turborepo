import { db } from '@/server/db';
import { and, eq } from 'drizzle-orm';
import { serverErrorsConstants } from '@/constants/server';
import { signUpEmailToken } from '@/server/db/schema';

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
  async function saveLifetimeToken(email: string, token: string, table: any): Promise<void> {
    try {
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
    } catch (error) {
      console.error(`<saveLifetimeToken> Error saving token for email: ${email}`, error);
    }
  }
  async function getLifetimeTokenByEmail(
    email: string,
    ignoreResent: boolean = false,
  ): Promise<string | null> {
    try {
      const whereClause = ignoreResent
        ? and(eq(signUpEmailToken.email, email))
        : and(eq(signUpEmailToken.email, email), eq(signUpEmailToken.isResent, false));
      const emailResetData = await db.query.signUpEmailToken.findFirst({
        where: whereClause,
      });

      return emailResetData?.token;
    } catch (error) {
      console.error(`<getLifetimeTokenByEmail> Error fetching token for email: ${email}`, error);
      return null;
    }
  }
  async function setLifetimeTokenAsResentByEmail(email: string): Promise<void> {
    try {
      await db
        .update(signUpEmailToken)
        .set({ isResent: true })
        .where(eq(signUpEmailToken.email, email));

      return;
    } catch (error) {
      console.error(`<setLifetimeTokenAsResentByEmail> Error updating for email: ${email}`, error);
      return null;
    }
  }
  async function clearLifetimeToken(id: number, table: any) {
    return await db.update(table).set({ token: null }).where(eq(table.id, id));
  }

  return {
    checkIfTokenExistsInDb,
    saveLifetimeToken,
    clearLifetimeToken,
    getLifetimeTokenByEmail,
    setLifetimeTokenAsResentByEmail,
  };
};
