import { encryptString, formatStringToBoolean, fromBase64 } from '@/lib/helpers';

import { db } from '@/server/db';
import { eq } from 'drizzle-orm';
import { user, User } from '@/server/db/schema';
import { Auth0_UserProfileType } from '@/@types/main';
import { logger } from '@/lib/services/logsApiProvider';
import { ZohoEnrichedFrom } from '@/@types/zoho';

/**
 * Creates a user record in PlanetScale.
 * @param userData The user data.
 * @param password The user password.
 * @param login The user login.
 * @param zohoIds The Zoho account and contact IDs.
 * @returns A promise that resolves when the user record is created.
 * @throws An error if the user record cannot be created.
 * @example
 * ```ts
 * await createUserRecordInPS(userData, password, login, zohoIds);
 * ```
 *
 **/
export async function createUserRecordInPS(
  userData: Auth0_UserProfileType,
  password: string,
  login: string,
  zohoIds?: { zohoAccountId: string | undefined; zohoContactId: string | undefined },
): Promise<void> {
  const publicKey = fromBase64(process.env.NEXT_PRIVATE_ENCRYPTING_PUBLIC_KEY || '');
  const encodedPassword = encryptString(password, publicKey);
  // Create user record in PlanetScale
  const userResponse = await db.select().from(user).where(eq(user.email, userData.email));

  let body: any = {
    email: userData.email,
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
    isIndividualUser: formatStringToBoolean(userData.user_metadata?.isIndividualUser || ''),
    password: encodedPassword,
    login,
  };

  if (zohoIds?.zohoAccountId && zohoIds?.zohoContactId) {
    body.zohoAccountId = zohoIds.zohoAccountId;
    body.zohoContactId = zohoIds.zohoContactId;
  }

  if (userResponse.length > 0) {
    await db.update(user).set(body).where(eq(user.email, userData.email));
    return;
  }
  await db.insert(user).values({
    auth0UserId: userData.user_id,
    ...body,
  });
}

/**
 * Creates an unverified user.
 * @param userData The user data.
 * @param password The user password.
 * @returns A promise that resolves when the user is created.
 * @example
 * ```ts
 * await createUnverifiedUser(userData, password);
 *  ```
 **/
export async function createUnverifiedUser(userData: Partial<User>): Promise<void> {
  if (!userData.email) {
    return;
  }

  logger.info('<createUnverifiedUser>', { email: userData.email });

  try {
    const isUserExist = await db.query.user.findFirst({
      where: eq(user.email, userData.email as string),
    });

    if (isUserExist) {
      return;
    }

    await db
      .insert(user)
      .values({ ...userData, zohoEnrichedFrom: ZohoEnrichedFrom.SignUp })
      .execute();
  } catch (error) {
    logger.error(`<createUnverifiedUser> with email - ${userData.email}`, error);
  }
}

/**
 * Gets a user by their Auth0 ID.
 * @param auth0UserId The Auth0 user ID.
 * @returns The user.
 * @example
 * ```ts
 * const user = await getUserByAuth0Id(auth0UserId);
 * ```
 **/
export async function getUserByAuth0Id(auth0UserId: string): Promise<User | undefined> {
  try {
    const response = await db.query.user.findFirst({
      where: eq(user.auth0UserId, auth0UserId),
    });
    return response;
  } catch (error) {
    logger.error(`<getFRUserByAuth0Id> with auth0UserId - ${auth0UserId}`, error);
  }
}

/**
 * Gets a user by their email.
 * @param email The user email.
 * @returns The user.
 * @example
 * ```ts
 * const user = await getUserByEmail(email);
 * ```
 **/
export async function getUserByEmail(email: string): Promise<User | undefined> {
  try {
    const response = await db.query.user.findFirst({
      where: eq(user.email, email),
    });
    return response;
  } catch (error) {
    logger.error(`<getFRUserByEmail> with email - ${email}`, error);
  }
}
/**
 * Update user.
 * @param userData The user data.
 * @param auth0UserId The user auth0UserId.
 * @returns A promise that resolves when the user is updated.
 * @example
 * ```ts
 * await updateUserByAuth0Id(userData, auth0UserId);
 *  ```
 **/
export async function updateUserByAuth0Id({
  userData,
  auth0UserId,
}: {
  userData: Partial<User>;
  auth0UserId: string;
}): Promise<void> {
  logger.info(
    `<updateUserByAuth0Id> auth0UserId - ${auth0UserId},  with email - ${userData.email}`,
  );

  try {
    await db.update(user).set(userData).where(eq(user.auth0UserId, auth0UserId)).execute();
  } catch (error) {
    logger.error(
      `<updateUserByAuth0Id> Error: auth0UserId - ${auth0UserId}, with email - ${userData.email}`,
      error,
    );
  }
}
