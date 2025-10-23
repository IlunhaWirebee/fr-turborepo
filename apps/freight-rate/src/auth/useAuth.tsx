import { AuthResponse, User } from '@/@types/main';
import { AuthService, ApiService } from '@/lib/services';
import decode from 'jsonwebtoken/decode';
import { useRecoilState, useSetRecoilState } from 'recoil';
import { authState } from '@/states/auth';
import { isUserDataEnrichedInSalesIq, userState } from '@/states/user';
import { mutate } from 'swr';
import { useRouter } from 'next/router';
import { SignUpResponse } from '@/lib/services/authProvider';
import { logErrorToMyService } from '@/lib/services/logsFrontProvider';
import { buildQueryParams } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { InitContactAndCompanyInHubspotPayload } from '@/@types/hubspot';
import { formatStringToFirstCapitalLetter } from '@/lib/helpers';

export const useAuth = () => {
  const { getItem, setItem, removeItem } = useLocalStorage();
  const [innerUser, setUser] = useRecoilState(userState);
  const [isUserDataEnrichedInSalesIqState, setIsUserDataEnrichedInSalesIq] = useRecoilState(
    isUserDataEnrichedInSalesIq,
  );
  const setExpired = useSetRecoilState(authState);
  const router = useRouter();

  const signUp = async ({
    email,
    firstName,
    lastName,
    companyName,
    officeNumber,
    phone,
    password,
    affiliateId,
    isIndividualUser,
  }: {
    email: string;
    firstName: string;
    lastName: string;
    companyName: string;
    officeNumber: string;
    phone: string;
    password: string;
    affiliateId?: string | null;
    isIndividualUser: string;
  }): Promise<any> => {
    try {
      const promisesToValidate = officeNumber
        ? [validatePhoneNumber(phone), validatePhoneNumber(officeNumber)]
        : [validatePhoneNumber(phone)];
      const signUpValidations: any = await Promise.all(promisesToValidate);

      if (!signUpValidations[0].success) {
        return { success: false, error: signUpValidations[0].error, fieldName: 'phone' };
      }

      if (officeNumber && !signUpValidations[1].success) {
        return { success: false, error: signUpValidations[2].error, fieldName: 'officeNumber' };
      }

      const { admin, associatedCompanyName, hubspotCompanyId, hubspotContactId, error } =
        await initContactAndCompanyInHubspot({
          companyName,
          email,
          phone,
          firstName: formatStringToFirstCapitalLetter(firstName),
          lastName: formatStringToFirstCapitalLetter(lastName),
          officeNumber,
          business: isIndividualUser === 'true' ? 'No' : 'Yes',
        });

      if (error) {
        return { success: false, error, fieldName: 'email' };
      }

      if (admin) {
        await router.push(
          `/company-exists?${buildQueryParams({
            companyName: admin.user_metadata.companyName,
            adminEmail: admin.email,
          })}`,
        );
        return { success: false };
      }
      const userMetadata = {
        firstName: formatStringToFirstCapitalLetter(firstName),
        lastName: formatStringToFirstCapitalLetter(lastName),
        companyName: associatedCompanyName ?? companyName,
        officeNumber,
        mobileNumber: phone,
        hubspotContactId,
        hubspotCompanyId,
        isAdminUser: 'true',
        isMainUser: 'true',
        isIndividualUser,
      };
      if (affiliateId) {
        userMetadata['affiliateId'] = affiliateId;
      }

      const data = await AuthService.signUp({
        email,
        password,
        userMetadata,
      });

      enrichZohoSalesIQVisitorData({
        firstName,
        lastName,
        email,
        companyName: associatedCompanyName ?? companyName,
        officeNumber,
        mobileNumber: phone,
      } as User);

      const emailSend = await sendEmailVerification(email, data);

      if (data.access_token && emailSend.success) {
        return { success: true, refreshToken: data.refresh_token };
      }
    } catch (e: any) {
      console.log(e);

      logErrorToMyService('Sign up error', {
        error: JSON.stringify(e),
      });
      return { success: false };
    }
  };

  const checkIfUserExistInDB = async (email: string) => {
    try {
      return await ApiService.post('/api/validateExistingUserEmail', { email });
    } catch (error) {
      console.error('error', error);
    }
  };
  const validatePhoneNumber = async (phone: string): Promise<any> => {
    try {
      return await ApiService.post('/api/validatePhoneNumber', { phone });
    } catch (error) {
      console.error('error', error);
    }
  };

  const sendEmailVerification = async (email: string, userTokens: SignUpResponse) => {
    try {
      return await ApiService.post('/api/sendEmailVerification', {
        email,
        userTokens,
      });
    } catch (error) {
      console.error('error', error);
    }
  };
  const resendEmailVerification = async (email: string, refreshToken: string) => {
    try {
      return await ApiService.post('/api/resendEmailVerification', {
        email,
        refreshToken,
      });
    } catch (error) {
      console.error('error', error);
    }
  };
  const initContactAndCompanyInHubspot = async (
    body: InitContactAndCompanyInHubspotPayload,
  ): Promise<any> => {
    try {
      return await ApiService.post('/api/initCompany', body, {
        timeout: 90_000,
        withCredentials: true,
      });
    } catch (error) {
      console.error('error', error);
    }
  };

  const login = async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }): Promise<AuthResponse> => {
    try {
      const userExistInDB = await checkIfUserExistInDB(email);

      if (!userExistInDB.success || !userExistInDB.emailVerified) {
        return { success: false, error: 'Incorrect login', fieldName: 'email' };
      }

      const data = await AuthService.login({ email, password });

      if (!data.access_token) {
        return {
          success: false,
          error: 'Incorrect login',
          fieldName: 'password',
        };
      }

      const user = getUserFromToken(data);

      authorizeUser(user);

      return { success: true };
    } catch (e) {
      console.log(e);

      return {
        success: false,
        error: 'Something went wrong',
        fieldName: 'password',
      };
    }
  };
  const refreshAccessToken = async () => {
    const data = await AuthService.refreshAccessToken(getItem('refresh_token') ?? '');
    if (!data?.access_token) {
      return;
    }

    const user = getUserFromToken(data);
    authorizeUser(user);

    if (!isUserDataEnrichedInSalesIqState) {
      const isEnriched = await enrichZohoSalesIQVisitorData(user);
      setIsUserDataEnrichedInSalesIq(isEnriched);
    }

    return data;
  };
  const getUserFromToken = ({
    id_token,
    access_token,
    refresh_token,
  }: {
    id_token: string;
    access_token: string;
    refresh_token: string;
  }): any => {
    try {
      setItem('id_token', id_token);
      setItem('access_token', access_token);

      if (refresh_token) {
        setItem('refresh_token', refresh_token);
      }

      const user = decode(id_token) as User;

      return user;
    } catch (e) {
      console.log(e);
    }
  };
  const authorizeUser = async (user: User) => {
    setExpired({
      expiredAt: user.exp * 1000,
    });
    setUser({
      user,
      isLoading: false,
    });
    const isEnriched = await enrichZohoSalesIQVisitorData(user);
    setIsUserDataEnrichedInSalesIq(isEnriched);
  };

  const logout = () => {
    setExpired({ expiredAt: null });
    setUser({ user: null, isLoading: false });
    removeItem('id_token');
    removeItem('access_token');
    removeItem('refresh_token');
    mutate((key) => true, undefined, { revalidate: false });
    router.push('/login');
  };
  const init = () => {
    if (!innerUser.isLoading) {
      return;
    }

    const id_token = getItem('id_token');
    const access_token = getItem('access_token');
    const refresh_token = getItem('refresh_token');

    if (!id_token || !access_token || !refresh_token) {
      setExpired({ expiredAt: null });
      setUser({
        user: null,
        isLoading: false,
      });
      return;
    }

    const user = getUserFromToken({ id_token, access_token, refresh_token });

    authorizeUser(user);

    console.log('REFRESHING ACCESS TOKEN');
    refreshAccessToken().catch((e) => {});
  };

  const onSignOut = (event: any) => {
    event.preventDefault();
    logout();
  };

  const enrichZohoSalesIQVisitorData = async (user: User): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const $zoho = window.$zoho || null;

    if (!$zoho || !$zoho.salesiq.visitor) {
      return false;
    }
    try {
      await $zoho.salesiq.visitor.info({
        Company: user.companyName,
        Fax: user.officeNumber,
      });

      await $zoho.salesiq.visitor.name(
        `${formatStringToFirstCapitalLetter(user.firstName)} ${formatStringToFirstCapitalLetter(
          user.lastName,
        )}`,
      );
      await $zoho.salesiq.visitor.email(user.email);
      await $zoho.salesiq.visitor.contactnumber(user.mobileNumber);
    } catch (error) {
      console.error('Error retrieving SalesIQ Unique ID:', error);
      return false;
    }
    return true;
  };
  const getZohoSalesIqId = (): string | undefined => {
    const $zoho = window.$zoho || null;

    if (!$zoho || !$zoho.salesiq.visitor) {
      return;
    }
    try {
      const uniqueUserId = $zoho.salesiq.visitor.uniqueuserid();
      return uniqueUserId;
    } catch (error) {
      console.error('Error retrieving SalesIQ Unique ID:', error);
      return;
    }
  };

  const createZohoRecordsFromLogin = async () => {
    try {
      await ApiService.post('/api/v2/post/zoho/createZohoRecordsFromLogin', {});
    } catch (error) {
      console.error('createZohoRecordsFromLogin error', error);
    }
  };
  const verifyPhoneSecretCode = async ({ phone, code }: { phone: string; code: string }) => {
    return await ApiService.post('/api/phoneNumberVerification/verifyPhoneCode', {
      phone,
      code,
    });
  };
  const sendPhoneNumberVerification = async ({ phone }: { phone: string }) => {
    return await ApiService.post('/api/phoneNumberVerification/sendPhoneNumberVerification', {
      phone,
    });
  };

  return {
    signUp,
    logout,
    login,
    init,
    refreshAccessToken,
    onSignOut,
    getUserFromToken,
    authorizeUser,
    enrichZohoSalesIQVisitorData,
    getZohoSalesIqId,
    createZohoRecordsFromLogin,
    resendEmailVerification,
    verifyPhoneSecretCode,
    sendPhoneNumberVerification,
  };
};
