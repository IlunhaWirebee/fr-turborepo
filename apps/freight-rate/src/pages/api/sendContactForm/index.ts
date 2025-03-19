import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { logger } from '@/lib/services/logsApiProvider';

export default async (request, response) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { email, firstName, lastName, message, phone } = request.body;
  const { sendContactForm } = sendEmailHelpers();
  try {
    // send template to client with sendgrid
    const receiverEmail = 'info@freightplatform.com';
    sendContactForm(receiverEmail, { email, firstName, lastName, message, phone });

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Send contact form error', error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
