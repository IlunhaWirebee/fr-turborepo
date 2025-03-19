import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { email } = req.body;

  try {
    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const { data } = await taiPrivateApiMiddleware(
      'get',
      `/api/brokerstaff/checkloginavailability?login=${email}`,
      {},
    );
    if (!data) {
      return res.status(200).json({ error: `Please enter valid email`, success: false });
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Validate Tai Staff Email error', error);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
