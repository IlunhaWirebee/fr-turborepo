'use-client';
import auth0, { AuthOptions } from 'auth0-js';
import axios from 'axios';
import decode from 'jsonwebtoken/decode';
import { ApiProvider } from './apiProvider';

/**
 * Auth flows
 *
 * Login: login() => !mfa required ? setSession() && initRefreshTokenTimeout() : MFAChallenge() => loginWithMFA() => setSession() && initRefreshTokenTimeout()
 * Signup: signup() =>
 * ReloadPage: checkAuthenticatedUser() => refreshAccessToken() => return getUserInfo()
 * Refresh token: refreshAccessToken() => setSession() && initRefreshTokenTimeout()
 */

export interface EmailLoginArguments {
  email: string;
  password: string;
}
export interface UserMetadata {
  hsToken?: string;
  deviceKey?: string;
  inviteId?: string;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  officeNumber?: string;
  phone?: string;
}

export interface SignUpArguments {
  email: string;
  password: string;
  userMetadata: UserMetadata;
}

export interface SignUpResponse {
  access_token: string;
  id_token: string;
  refresh_token: string;
}

export class AuthProvider {
  auth0;

  accessToken: string | null = null;
  idToken: string | null = null;
  refreshToken: string | null = null;

  expiresAt = 0;

  constructor(
    private apiService: ApiProvider,
    private authOptions: AuthOptions,
    private authURL: string,
    private authConnection: string,
  ) {}

  init() {
    if (this.auth0) {
      return;
    }

    this.auth0 = new auth0.WebAuth(this.authOptions);
  }

  async refreshAccessToken(refresh_token: string) {
    try {
      const res = await axios.post(`${this.authURL}/oauth/token`, {
        refresh_token,
        grant_type: 'refresh_token',
        client_id: this.authOptions.clientID,
      });

      if (!res.data.access_token) {
        this.logout();
        return;
      }

      return res.data;
      // this.setSession(res.data);
      // this.initRefreshTokenTimeout();
    } catch (e) {
      console.log(e);
      this.logout();
    }
  }

  async login({ email, password }: EmailLoginArguments) {
    try {
      const res = await axios.post(`${this.authURL}/oauth/token`, {
        username: email,
        password: password,
        grant_type: 'password',
        client_id: this.authOptions.clientID,
        responseType: 'token id_token',
        scope: 'offline_access',
      });

      if (res?.data.access_token) {
        this.initRefreshTokenTimeout();
        return res?.data;
      }
    } catch (err: any) {
      if (err.response?.data.error === 'mfa_required') {
        return await this.MFAChallenge({
          mfaToken: err.response.data.mfa_token,
        });
      }

      return err;
    }
  }

  async MFAChallenge({ mfaToken }: { mfaToken: string }) {
    try {
      const res = await axios.post(`${this.authURL}/mfa/challenge`, {
        mfa_token: mfaToken,
        challenge_type: 'oob',
        client_id: this.authOptions.clientID,
      });

      return {
        mfaToken,
        oobCode: res.data.oob_code,
      };
    } catch (e) {
      console.log(e);
      return e;
    }
  }

  async signUp({ email, password, userMetadata }: SignUpArguments): Promise<SignUpResponse> {
    this.init();

    return new Promise((resolve, reject) => {
      const data = {
        connection: this.authConnection,
        email,
        password,
        scope: 'offline_access',
        userMetadata,
      };

      const onSignup = async (
        err,
        authResult: {
          accessToken: string;
          idToken: string;
          refreshToken: string;
        },
      ) => {
        if (err) {
          return reject(err);
        }

        resolve({
          access_token: authResult.accessToken,
          id_token: authResult.idToken,
          refresh_token: authResult.refreshToken,
        });
      };

      this.auth0.signupAndAuthorize(data, onSignup);
    });
  }

  async getUserInfo() {
    try {
      return await this.apiService.get(`/user/current`);
    } catch (e) {
      console.log(e);
      throw new Error(e as string);
    }
  }

  decodeIDToken() {
    // Keep 2 minutes before expiration
    const payload: any = decode(this.idToken as string);
    const exp = payload.exp * 1000 - 2 * 60 * 1000;
    this.expiresAt = exp;
  }

  isIDTokenExpired() {
    return this.expiresAt < new Date().getTime();
  }

  setSession({ access_token, id_token, refresh_token }: SignUpResponse) {
    if (refresh_token) {
      this.refreshToken = refresh_token;
      localStorage.setItem('FQF_refresh_token', refresh_token);
    }

    this.accessToken = access_token;
    this.idToken = id_token;

    localStorage.setItem('FQF_access_token', access_token);
    localStorage.setItem('FQF_id_token', id_token);

    this.decodeIDToken();
  }

  // TODO: implement refresh token
  initRefreshTokenTimeout() {
    // this.refreshAccessToken()
    setTimeout(() => {
      console.log('refresh token');
    }, this.expiresAt - new Date().getTime());
  }

  logout() {
    this.revokeRefreshToken().then(() => {
      console.log('revokeRefreshToken');
    });

    localStorage.removeItem('id_token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('access_token');
    window.location.href = '/login';
  }

  async revokeRefreshToken() {
    await axios.post(`${this.authURL}/oauth/revoke`, {
      token: this.refreshToken,
      client_id: this.authOptions.clientID,
    });
  }
}
