import { apiValidations } from '@/lib/apiValidations';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { email } = req.body;

  try {
    const { validateEmail } = apiValidations();

    const emailDeliverability = await validateEmail(email);

    if (emailDeliverability === 'UNDELIVERABLE') {
      return res.status(200).json({ error: `Please enter valid email`, success: false });
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Validate Email error', error);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
