import { NextApiRequest, NextApiResponse } from 'next';
import { uploadImageToS3 } from '@/lib/awsHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { avatar, companyId } = req.body;

    if (!avatar || !companyId) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    await authMiddleware(req, res);

    const avatarFileName = `static/avatar_${companyId}.png`;

    await uploadImageToS3(avatarFileName, avatar);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Update tai company logo error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
