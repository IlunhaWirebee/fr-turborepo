import { AuthProvider } from './authProvider';
import { ApiProvider } from './apiProvider';

export const ApiService = new ApiProvider(process.env.NEXT_PUBLIC_API_ENDPOINT_URL ?? '');

export const AuthService = new AuthProvider(
  ApiService,
  {
    domain: process.env.NEXT_PUBLIC_AUTH_DOMAIN ?? '',
    clientID: process.env.NEXT_PUBLIC_AUTH_CLIENT_ID ?? '',
    redirectUri: 'http://localhost:3000/authorize',
  },
  `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}`,
  process.env.NEXT_PUBLIC_AUTH_CONNECTION ?? '',
);
