import {
  getQuickBooksRefreshToken,
  updateQuickBooksRefreshToken,
} from '@/lib/api-helpers/quickBooks';
import { logger } from '@/lib/services/logsApiProvider';

const logPrefix = '<getQuickBooksAccessToken>';
const qbClientId = process.env.NEXT_PRIVATE_QUICK_BOOKS_CLIENT_ID || '';
const qbClientSecret = process.env.NEXT_PRIVATE_QUICK_BOOKS_CLIENT_SECRET || '';

let quickBooksAccessTokenCache: {
  token: string;
  expiresAt: number;
} | null = null;

const ACCESS_TOKEN_TTL_MS = 59 * 60 * 1000;

export async function getQuickBooksAccessToken() {
  try {
    const now = Date.now();

    if (
      quickBooksAccessTokenCache &&
      quickBooksAccessTokenCache.token &&
      quickBooksAccessTokenCache.expiresAt > now
    ) {
      return quickBooksAccessTokenCache.token;
    }
    logger.info(`${qbClientId} --- ${qbClientSecret}`);
    const basicAuth = 'Basic ' + Buffer.from(`${qbClientId}:${qbClientSecret}`).toString('base64');

    const quickBooksRefreshToken = await getQuickBooksRefreshToken();
    console.log('🚀 ~ getQuickBooksAccessToken ~ quickBooksRefreshToken:', quickBooksRefreshToken);

    if (!quickBooksRefreshToken) {
      logger.error(`${logPrefix} Error: No refresh token found in DB`);
      return null;
    }

    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: quickBooksRefreshToken.refreshToken,
    });

    const result = await fetch('https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: basicAuth,
      },
      body: params.toString(),
    });

    if (!result.ok) {
      logger.error(`${logPrefix} result Error: ${result.statusText}`, {
        result,
      });
      return null;
    }
    const data = await result.json();

    const newAccessToken = data.access_token;
    const newRefreshToken = data.refresh_token;

    await updateQuickBooksRefreshToken({
      id: quickBooksRefreshToken.id,
      refreshToken: newRefreshToken,
    });

    const expiresAt = Date.now() + ACCESS_TOKEN_TTL_MS;

    quickBooksAccessTokenCache = {
      token: newAccessToken,
      expiresAt,
    };

    return newAccessToken;
  } catch (error) {
    logger.error(`${logPrefix} Error: ${error}`);
    return null;
  }
}
