import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { email, firstName, lastName, message, phone } = request.body;
  const { sendContactForm } = sendEmailHelpers();
  try {
    // send template to client with sendgrid
    const receiverEmail = 'info@freightplatform.com';
    await sendContactForm(receiverEmail, { email, firstName, lastName, message, phone });

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error(
      `<sendContactForm> email: ${email}, full name: ${
        firstName + ' ' + lastName
      }, message: ${message}`,
      error,
    );
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
