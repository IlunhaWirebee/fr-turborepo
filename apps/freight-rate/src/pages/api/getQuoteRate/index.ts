import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const body = request.body;
  const { getQuoteRateFromTai, getCarrierIdentifiersToHide } = taiApiHelpers();

  try {
    const quotes = await getQuoteRateFromTai({
      ...body,
      AuthenticationKey: process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
    });

    const carrierIdentifiersToHide = getCarrierIdentifiersToHide();

    const filteredQuotes = quotes.filter(
      (quote) => quote.carrierSCAC && !carrierIdentifiersToHide.includes(quote.carrierSCAC),
    );

    return response.status(200).json({ status: true, quotes: filteredQuotes });
  } catch (error: any) {
    logger.error('Error', error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
