import { createVerificationCheck } from '@/lib/api-helpers/twilioVerify';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { phone, code } = request.body;

  if (!phone || !code) {
    return response
      .status(400)
      .json({ error: 'Phone number and code are required', success: false });
  }
  try {
    const result = await createVerificationCheck(phone, code);
    return response.status(200).json({
      success: true,
      result: {
        valid: result.valid,
      },
    });
  } catch (error: any) {
    logger.error(`<sendPhoneNumberVerification> phone: ${phone}, error`, error?.message);
    return response
      .status(500)
      .json({ error: error?.message || 'An error occurred', success: false });
  }
};
