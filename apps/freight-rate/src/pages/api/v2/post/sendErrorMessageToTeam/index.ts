import { Auth0_TokenUserData } from '@/@types/main';
import { serverErrorsConstants } from '@/constants/server';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { shipmentBody } = req.body;

  try {
    // get auth0 token
    const { sendWarningEmail } = sendEmailHelpers();
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const description = `Error occurred while creating shipment. 
    User email: ${userData.email},
    Shipment body: ${JSON.stringify(shipmentBody)}`;

    logger.error('Error occurred while creating shipment', { description: description });

    const emailsToSent = process.env.NEXT_PRIVATE_DEV_TEAM_EMAILS || '';

    await sendWarningEmail(description, emailsToSent);

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Error', error);
    return res.status(500).json({
      error: 'An error occurred',
      errorCode: serverErrorsConstants.serverError,
      success: false,
    });
  }
};
