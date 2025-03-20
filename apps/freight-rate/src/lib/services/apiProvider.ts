import axios, { AxiosInstance } from 'axios';
import { logErrorToMyService } from './logsFrontProvider';
import decode from 'jsonwebtoken/decode';
import { User } from '@/@types/main';

export class ApiProvider {
  http: AxiosInstance;

  URLAuthStopList = ['user/oauth-highway/exchange-auth-token'];

  constructor(private apiEndpoint: string) {
    this.http = axios.create({
      baseURL: apiEndpoint,
      timeout: 30000,
    });
    this.configureInterceptor();
  }

  get(url: string, params?) {
    return this.http.get(url, { params }).then((res) => {
      return res.data;
    });
  }

  getMock(url: string, mock) {
    return Promise.resolve(mock);
  }

  post(url: string, data, params?) {
    return this.http.post(url, data, params).then((res) => res.data);
  }

  put(url: string, data, params?) {
    return this.http.put(url, data, params).then((res) => res.data);
  }

  patch(url: string, data, params?) {
    return this.http.patch(url, data, params).then((res) => res.data);
  }

  delete(url: string, params?) {
    return this.http.delete(url, params).then((res) => res.data);
  }

  configureInterceptor() {
    this.http.interceptors.request.use(
      (config) => {
        if (this.isURLInStopList(config.url as string)) {
          return config;
        }
        const token = localStorage.getItem('id_token');
        config.headers.Authorization = `Bearer ${token}`;
        config.headers['Content-Type'] = 'application/json';
        return config;
      },
      (error) => {
        const id_token = localStorage.getItem('id_token');
        if (id_token) {
          const user = decode(id_token) as User;
          logErrorToMyService(`Error from axios request interceptor.`, {
            error: JSON.stringify(error),
            user: JSON.stringify(user),
          });
          return Promise.reject(error);
        }
        logErrorToMyService(`Error from axios request interceptor.`, {
          error: JSON.stringify(error),
        });
        return Promise.reject(error);
      },
    );
    this.http.interceptors.response.use(
      function (response) {
        return response;
      },
      function (error) {
        if (error.response?.status !== 401) {
          logErrorToMyService(`Error from axios response interceptor.`, {
            error: JSON.stringify(error),
          });
          return Promise.reject(error);
        }
        localStorage.removeItem('id_token');
        localStorage.removeItem('access_token');
        localStorage.removeItem('access_token');
        window.location.href = '/login';
      },
    );
  }

  isURLInStopList(baseURL: string) {
    let status = false;
    this.URLAuthStopList.forEach((url) => {
      if (baseURL.includes(url)) {
        status = true;
      }
    });

    return status;
  }
}

export const limit = 600;
