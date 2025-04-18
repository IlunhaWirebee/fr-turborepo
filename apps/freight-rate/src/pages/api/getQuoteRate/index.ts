import { getFilteredRateQuotes } from '@/lib/api-helpers/getRateQuote';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { body } = request;

  try {
    logger.info('<getQuoteRate>', body);
    const quotes = await getFilteredRateQuotes(body);
    logger.info('<getQuoteRate> finished successfully');
    throw new Error('Simulating an error for testing purposes'); // Simulate an error for testing
    return response.status(200).json({ status: true, quotes });
  } catch (error: any) {
    try {
      await new Promise((resolve) => setTimeout(resolve, 130_000));
      await new Promise((resolve) => setTimeout(resolve, 3_000));
      logger.warn('<getQuoteRate> - retrying', { error, body });
      logger.info('<getQuoteRate> - second attempt', body);
      const quotes = await getFilteredRateQuotes(body);
      logger.info('<getQuoteRate> finished successfully');
      return response.status(200).json({ status: true, quotes });
    } catch (secondError: any) {
      logger.error('<getQuoteRate> - error', { error: secondError, body });
      return response.status(500).json({ error: 'An error occurred', success: false });
    }
  }
};
