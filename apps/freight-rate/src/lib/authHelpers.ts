import { AllUsers, Auth0_TokenUserData, Auth0_UserProfileType } from '@/@types/main';
import axios, { AxiosResponse } from 'axios';
import { buildQueryParams } from './utils';
import JwksRsa from 'jwks-rsa';
import { logger } from '@/lib/services/logsApiProvider';
import verify from 'jsonwebtoken/verify';

export const authHelpers = () => {
  const authMiddleware = async (req, res): Promise<Auth0_TokenUserData> => {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new Error('Unauthorized');
    }

    const client = JwksRsa({
      jwksUri: `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/.well-known/jwks.json`,
      requestHeaders: {}, // Optional
      timeout: 30000, // Defaults to 30s
    });

    const keys = await client.getSigningKeys();
    const signingKey: any = keys.find((key) => key.alg === 'RS256');
    const { publicKey } = signingKey;
    try {
      const decoded = verify(token, publicKey, {
        // Use publicKey here
        algorithms: ['RS256'],
      });
      return decoded as Auth0_TokenUserData;
    } catch (error: any) {
      logger.warn('Unauthorized', error);
      throw new Error('unauthorized');
    }
  };
  const getAuth0Token = async () => {
    // Obtain an Access Token
    const authResponse = await axios.post(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/oauth/token`,
      {
        client_id: process.env.NEXT_PUBLIC_AUTH_API_CLIENT_ID,
        client_secret: process.env.NEXT_AUTH_API_CLIENT_SECRET,
        audience: `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/`,
        grant_type: 'client_credentials',
      },
      {
        headers: {
          'content-type': 'application/json',
        },
      },
    );
    return { data: authResponse.data };
  };
  const getAuth0UsersByEmail = async (
    email: string,
    accessToken: string,
  ): Promise<{ data: Auth0_UserProfileType[] }> => {
    const userResponse = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users-by-email?${buildQueryParams({
        email: email,
      })}`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    return { data: userResponse.data };
  };
  const getAuth0UserByUserId = async (
    user_id: string,
    accessToken: string,
  ): Promise<{ data: Auth0_UserProfileType }> => {
    const response = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users/${user_id}`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    return { data: response.data };
  };
  const activateUserVerifiedStatus = async (user: Auth0_UserProfileType, accessToken: string) => {
    const auth0UserStatusUpdated = await axios.patch(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users/${encodeURIComponent(
        user.user_id,
      )}`,
      {
        email_verified: true,
      },
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    return { data: auth0UserStatusUpdated.data };
  };

  const setCustomerAndStaffIdsToAuth0User = async (
    user: Auth0_UserProfileType,
    customerId: string,
    staffId: string,
    accessToken: string,
  ): Promise<AxiosResponse<any>> => {
    return await axios.patch(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users/${encodeURIComponent(
        user.user_id,
      )}`,
      {
        user_metadata: {
          ...user.user_metadata,
          customerId,
          staffId,
        },
      },
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
  };
  const updateAuth0UserData = async (
    user_id: string,
    userData: any,
    accessToken: string,
  ): Promise<AxiosResponse<any>> => {
    return await axios.patch(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users/${encodeURIComponent(user_id)}`,
      {
        ...userData,
        connection: process.env.NEXT_PUBLIC_AUTH_CONNECTION,
      },
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
  };

  const resetPassword = async (password, accessToken, user_id) => {
    const auth0UserStatusUpdated = await axios.patch(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users/${encodeURIComponent(user_id)}`,
      {
        password,
        connection: process.env.NEXT_PUBLIC_AUTH_CONNECTION,
      },
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    return { data: auth0UserStatusUpdated.data };
  };
  const getAuth0UsersByCompanyId = async (
    companyId: string,
    accessToken: string,
  ): Promise<{ data: Auth0_UserProfileType[] }> => {
    const response = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        params: { q: `user_metadata.customerId:"${companyId}"`, search_engine: 'v3' },
      },
    );
    return { data: response.data };
  };
  const getUsersByContactId = async (
    contactId: string,
    accessToken: string,
  ): Promise<{ data: Auth0_UserProfileType[] }> => {
    const response = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        params: { q: `user_metadata.contactId:"${contactId}"`, search_engine: 'v3' },
      },
    );
    return { data: response.data };
  };
  const getAuth0UsersByHubspotContactId = async (
    contactId: string,
    accessToken: string,
  ): Promise<{ data: Auth0_UserProfileType[] }> => {
    const response = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        params: { q: `user_metadata.hubspotContactId:"${contactId}"`, search_engine: 'v3' },
      },
    );
    return { data: response.data };
  };
  const createUserInAuth0 = async (
    body: any,
    accessToken: string,
  ): Promise<Auth0_UserProfileType> => {
    const response = await axios.post(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users`,
      {
        ...body,
        connection: process.env.NEXT_PUBLIC_AUTH_CONNECTION,
      },
      {
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    return response.data;
  };
  const deleteAuth0User = async (
    user_id: string,
    accessToken: string,
  ): Promise<AxiosResponse<any>> => {
    return await axios.delete(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users/${encodeURIComponent(user_id)}`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
  };
  const getUserByStaffId = async (staffId: number, accessToken: string) => {
    const response = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        params: { q: `user_metadata.staffId:"${staffId}"`, search_engine: 'v3' },
      },
    );
    return response.data;
  };
  const getAllAuth0Users = async (
    accessToken: string,
    per_page: number,
    page: number,
    search: string,
    searchBy: 'email' | 'companyName' | 'companyId' = 'email',
  ): Promise<AllUsers> => {
    const searchQuery = {
      email: `email:"${search}"`,
      companyName: `user_metadata.companyName:"${search}"`,
      companyId: `user_metadata.customerId:"${search}"`,
    };
    const params = {
      q: search ? searchQuery[searchBy] : '',
      per_page,
      page: page - 1,
      include_totals: 'true',
      sort: 'created_at:-1',
      search_engine: 'v3',
    };

    const response = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users`,
      {
        maxBodyLength: Infinity,
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        params,
      },
    );

    return response.data;
  };
  const getUsersByQuery = async (
    query: string,
    accessToken: string,
  ): Promise<Auth0_UserProfileType[]> => {
    const response = await axios.get(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/api/v2/users`,
      {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        params: { q: query, search_engine: 'v3' },
      },
    );
    return response.data;
  };

  const resetPasswordByEmail = async (email: string) => {
    await axios.post(
      `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/dbconnections/change_password`,
      {
        client_id: `${process.env.NEXT_PUBLIC_AUTH_API_CLIENT_ID}`,
        email,
        connection: 'main',
      },
      {
        headers: { 'content-type': 'application/json' },
      },
    );
  };

  return {
    getAuth0Token,
    getAuth0UsersByEmail,
    activateUserVerifiedStatus,
    resetPassword,
    setCustomerAndStaffIdsToAuth0User,
    updateAuth0UserData,
    getAuth0UsersByCompanyId,
    getAuth0UserByUserId,
    createUserInAuth0,
    deleteAuth0User,
    getUserByStaffId,
    getAllAuth0Users,
    getUsersByQuery,
    getUsersByContactId,
    getAuth0UsersByHubspotContactId,
    authMiddleware,
    resetPasswordByEmail,
  };
};
