import { createVerification } from '@/lib/api-helpers/twilioVerify';
import { logger } from '@sentry/nextjs';
import { NextApiRequest, NextApiResponse } from 'next';

const TEMP_BLOCK_API_MESSAGE =
  'The destination phone number has been temporarily blocked by Twilio due to fraudulent activities.';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { phone } = request.body;

  if (!phone) {
    return response.status(400).json({ error: 'Phone number is required', success: false });
  }
  try {
    const result = await createVerification(phone);
    return response.status(200).json({ success: true, result });
  } catch (error: any) {
    logger.error(`<sendPhoneNumberVerification> phone: ${phone}, error`, error);
    const errorMessage = error?.message.toString()?.includes(TEMP_BLOCK_API_MESSAGE)
      ? 'Phone number is temporarily blocked due to suspected fraud'
      : error?.message || 'An error occurred while sending verification code.';
    return response.status(500).json({ error: errorMessage, success: false });
  }
};
