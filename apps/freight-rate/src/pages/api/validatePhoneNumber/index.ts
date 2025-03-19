import { apiValidations } from '@/lib/apiValidations';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { phone } = req.body;

  try {
    const { validatePhone } = apiValidations();

    const isValidPhone = await validatePhone(phone);

    if (!isValidPhone) {
      return res.status(200).json({ error: `Please enter valid phone number`, success: false });
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Validate phone number error', error);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
