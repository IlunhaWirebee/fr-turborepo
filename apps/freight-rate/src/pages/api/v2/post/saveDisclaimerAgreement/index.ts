import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { saveDisclaimerAgreement } from '@/lib/api-helpers/disclaimerAgreements';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { authMiddleware } = authHelpers();

  try {
    const {
      shipmentId,
      shipmentAmount,
      paymentAttemptId,
      disclaimerTextShown,
      checkboxLabelShown,
    } = req.body;

    const userData = await authMiddleware(req, res);

    const ipAddress =
      (req.headers['x-forwarded-for'] as string) || (req.socket.remoteAddress as string);

    const body = {
      companyId: parseInt(userData.customerId),
      staffId: parseInt(userData.staffId),
      auth0UserId: userData.sub,
      firstName: userData.firstName,
      lastName: userData.lastName,
      shipmentId,
      companyName: userData.companyName,
      shipmentAmount,
      paymentAttemptId,
      disclaimerTextShown,
      checkboxLabelShown,
      userAgent: req.headers['user-agent'],
      ipAddress,
    };
    const agreementId = await saveDisclaimerAgreement(body);
    return res.status(200).json({
      success: true,
      agreementId,
    });
  } catch (error: any) {
    logger.error('Save disclaimer agreement error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
