import { apiDrizzleHelpers } from '@/lib/apiDrizzleHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { decryptString, fromBase64, generatePassword, preparePhoneToTAIApi } from '@/lib/helpers';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { signUpEmailToken } from '@/server/db/schema';
import { serverErrorsConstants } from '@/constants/server';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { confirmEmailHelpers } from '@/lib/confirmEmailHelpers';
import { createUserRecord, getUserByEmail } from '@/lib/api-helpers/users';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { token, savedQuoteItem } = request.body;

    logger.info('<confirmEmailAndCreateTaiCustomer> request body', request.body);

    const {
      getAuth0Token,
      getAuth0UsersByEmail,
      activateUserVerifiedStatus,
      setCustomerAndStaffIdsToAuth0User,
      getAuth0UserByUserId,
    } = authHelpers();
    const { checkIfTokenExistsInDb, clearLifetimeToken } = apiDrizzleHelpers();

    const {
      getDataFromDecryptedString,
      setDefaultOptionsToCustomer,
      saveQuoteItemIfItExist,
      createAccountsInTai,
    } = confirmEmailHelpers();

    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const privateKey = fromBase64(process.env.NEXT_PRIVATE_DECRYPTING_PRIVATE_KEY || '');

    const decryptedString = decryptString(token, privateKey);

    // get auth0 token
    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const decryptedData = getDataFromDecryptedString(decryptedString);

    const { email, lifetimeToken } = decryptedData;

    if (!email || !lifetimeToken) {
      logger.warn('<confirmEmailAndCreateTaiCustomer> Email or lifetime token not found', {
        token,
      });
      return response.status(200).json({
        error: 'Email or password not found',
        errorCode: serverErrorsConstants.linkInvalid,
        success: false,
      });
    }

    const linkLifetimeTokenResponse = await checkIfTokenExistsInDb(lifetimeToken, signUpEmailToken);

    if (!linkLifetimeTokenResponse.success) {
      logger.warn('<confirmEmailAndCreateTaiCustomer> Token not found in db', {
        linkLifetimeTokenResponse,
      });
      return response.status(200).json(linkLifetimeTokenResponse);
    }

    // Check if the email exists in the database
    const [userEmailsResponse, taiStaffResponse, freightRateUser] = await Promise.all([
      getAuth0UsersByEmail(email, access_token),
      taiPrivateApiMiddleware('get', `/api/brokerstaff/checkloginavailability?login=${email}`, {}),
      getUserByEmail(email),
    ]);

    if (!taiStaffResponse.data) {
      logger.warn(
        '<confirmEmailAndCreateTaiCustomer> Tai staff response is empty',
        taiStaffResponse,
      );
      return response.status(200).json({ error: `Please enter valid email`, success: false });
    }

    // verify user email in auth0
    const userEmailVerifiedResponse = await activateUserVerifiedStatus(
      userEmailsResponse.data[0],
      access_token,
    );

    if (!userEmailVerifiedResponse.data.email_verified) {
      logger.warn(
        '<confirmEmailAndCreateTaiCustomer> User email not verified',
        userEmailVerifiedResponse.data,
      );
      return response.status(200).json({ error: 'User email not verified', success: false });
    }

    const { user_metadata } = userEmailsResponse.data[0];
    let hubspotCompanyId = user_metadata?.hubspotCompanyId;

    if (!hubspotCompanyId) {
      const maxQuantityOfMs = 10_000;
      let currentMsDelay = 1000;

      while (!hubspotCompanyId && currentMsDelay < maxQuantityOfMs) {
        const userResponse = await getAuth0UserByUserId(
          userEmailsResponse.data[0].user_id,
          access_token,
        );

        if (userResponse.data?.user_metadata?.hubspotCompanyId) {
          hubspotCompanyId = userResponse.data.user_metadata.hubspotCompanyId;
        }

        currentMsDelay += 1000;
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    // generate random password
    const password = generatePassword();

    const createTaiAccountsBody = {
      companyName: user_metadata.companyName,
      contactName: `${user_metadata.firstName} ${user_metadata.lastName}`,
      email: userEmailsResponse.data[0].email,
      phone: preparePhoneToTAIApi(user_metadata.mobileNumber),
      password,
      hubspotContactId: user_metadata.hubspotContactId,
      hubspotCompanyId,
      ...(user_metadata.officeNumber && {
        officeNumber: preparePhoneToTAIApi(user_metadata.officeNumber),
      }),
      ...(user_metadata.affiliateId && { affiliate: user_metadata.affiliateId }),
    };

    logger.info('createAccountsInTai', {
      createTaiAccountsBody: {
        ...createTaiAccountsBody,
        password: '********',
      },
    });

    const taiAccountIds = await createAccountsInTai({
      ...createTaiAccountsBody,
      zohoAccountId: freightRateUser?.zohoAccountId as string,
      zohoContactId: freightRateUser?.zohoContactId as string,
    });

    if (!taiAccountIds.companyId || !taiAccountIds.staffId) {
      logger.warn('<confirmEmailAndCreateTaiCustomer> Tai account ids not found after creating', {
        taiAccountIds,
      });
      return response.status(200).json({
        error: 'An error occurred',
        errorCode: serverErrorsConstants.serverError,
        success: false,
      });
    }

    const taiCustomerId = taiAccountIds.companyId.toString();
    const taiStaffId = taiAccountIds.staffId.toString();

    await setCustomerAndStaffIdsToAuth0User(
      userEmailsResponse.data[0],
      taiCustomerId,
      taiStaffId,
      access_token,
    );

    const userData = {
      ...userEmailsResponse.data[0],
      user_metadata: { ...user_metadata, customerId: taiCustomerId, staffId: taiStaffId },
    };

    await Promise.all([
      createUserRecord(userData, password, email),
      setDefaultOptionsToCustomer(taiCustomerId),
      clearLifetimeToken(linkLifetimeTokenResponse.id as number, signUpEmailToken),
      saveQuoteItemIfItExist(savedQuoteItem, taiCustomerId, taiStaffId, userData, access_token),
    ]);

    logger.info(`<confirmEmailAndCreateTaiCustomer> User ${email} created in TAI and Freight Rate`);

    return response.status(200).json({ email: email, success: true });
  } catch (error: any) {
    logger.error('<confirmEmailAndCreateTaiCustomer> error', error);
    return response.status(200).json({
      error: 'An error occurred',
      errorCode: serverErrorsConstants.serverError,
      success: false,
    });
  }
};
