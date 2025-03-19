import { createDwollaWebhook, getDwollaApiAccessToken } from '@/lib/dwollaApiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { authorization } = req.headers;

  const { webhookLink } = req.query;

  if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized', success: false });
  }

  try {
    const token = await getDwollaApiAccessToken();
    const webhook = await createDwollaWebhook(
      'https://dev.freightrate.com/api/v2/post/dwollaWebhook',
      token,
    );

    return res.status(200).json({ success: true, webhook });
  } catch (error: any) {
    console.error('error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
