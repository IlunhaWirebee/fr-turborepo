import { logger } from '@/lib/services/logsApiProvider';

let accessToken: string | null = null;
let tokenExpiresAt: number = 0; // Timestamp when the token expires

const logPrefix = '<getZohoAccessToken>';

export const ZOHO_API_URL = 'https://www.zohoapis.com';
const zohoTokenUrl = `https://accounts.zoho.com/oauth/v2/token`;
const zohoClientId = process.env.NEXT_PRIVATE_ZOHO_API_CLIENT_ID || '';
const zohoClientSecret = process.env.NEXT_PRIVATE_ZOHO_API_CLIENT_SECRET || '';
const zohoRefreshToken = process.env.NEXT_PRIVATE_ZOHO_API_REFRESH_TOKEN || '';

if (!zohoClientId || !zohoClientSecret || !zohoRefreshToken) {
  logger.error(`${logPrefix} Zoho API credentials not set`);
  throw new Error('Zoho API credentials not set');
}

/**
 * Fetches a new Zoho access token if the current token is expired or not set.
 * Using the Self-Client Authorization code flow from Zoho OAuth 2.0 documentation:
 * https://www.zoho.com/accounts/protocol/oauth/self-client/authorization-code-flow.html
 *
 * Will have to run this curl command to get the refresh token (which doesn't expire):
 * ```bash
 * curl --location --request POST 'https://accounts.zoho.com/oauth/v2/token' \
 * --header 'Content-Type: application/x-www-form-urlencoded' \
 * --data-urlencode 'client_id=CLIENT_ID' \
 * --data-urlencode 'client_secret=CLIENT_SECRET' \
 * --data-urlencode 'grant_type=authorization_code' \
 * --data-urlencode 'code=CODE'
 * ```
 *
 * @returns The Zoho access token if successful, or null if there is an error.
 */
export async function getZohoAccessToken(): Promise<string | null> {
  if (!accessToken || Date.now() >= tokenExpiresAt) {
    return await fetchNewZohoAccessToken();
  }
  return accessToken;
}

/**
 * Fetches a new Zoho access token using the refresh token.
 *
 * @returns The Zoho access token if successful, or null if there is an error.
 */
async function fetchNewZohoAccessToken(): Promise<string | null> {
  logger.info(`${logPrefix} fetching new Zoho access token`);
  try {
    const response = await fetch(zohoTokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: zohoClientId,
        client_secret: zohoClientSecret,
        refresh_token: zohoRefreshToken,
        grant_type: 'refresh_token',
      }),
    });

    if (!response.ok) {
      logger.error(`${logPrefix} Error fetching access token:`, response.statusText);
      return null;
    }

    const data = await response.json();
    if (data.error) {
      logger.error(`${logPrefix} Error fetching access token:`, data.error);
      return null;
    }
    accessToken = data.access_token || null;
    tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000; // Refresh 1 min before expiration

    logger.info(`${logPrefix} Zoho Access token refreshed!`);
    return accessToken;
  } catch (error) {
    logger.error(`${logPrefix} Error fetching access token:`, error);
    return null;
  }
}
