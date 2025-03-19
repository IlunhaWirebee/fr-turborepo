import { ERROR, INFO } from '@/constants/logs';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { name, body, type } = req.body;

  if (type === INFO) {
    logger.info(name, body);
  } else if (type === ERROR) {
    logger.error(name, body);
  } else {
    logger.warn(name, body);
  }

  return res.status(200).json({ success: true });
};
