import { Auth0_TokenUserData } from '@/@types/main';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const staffId = userData.staffId;

    const taiProfileInfo = await taiPrivateApiMiddleware(
      'get',
      `/api/customerstaff/edit/${staffId}`,
      {},
      {
        retryCount: 2,
        retryDelayMs: 1000,
      },
    );

    const {
      proofOfDeliveryNotification,
      shipmentDeliveredStatusChangeNotification,
      shipmentOutForDeliveryStatusChangeNotification,
      shipmentPickedUpStatusChangeNotification,
      shipmentStatusChangeNotification,
      includeInARCollectionNotices,
      invoiceNotification,
    } = taiProfileInfo.data;

    return res.status(200).json({
      success: true,
      userData: {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,

        notifications: [
          { proofOfDeliveryNotification: proofOfDeliveryNotification },
          { shipmentDeliveredStatusChangeNotification: shipmentDeliveredStatusChangeNotification },
          {
            shipmentOutForDeliveryStatusChangeNotification:
              shipmentOutForDeliveryStatusChangeNotification,
          },
          { shipmentPickedUpStatusChangeNotification: shipmentPickedUpStatusChangeNotification },
          { shipmentStatusChangeNotification: shipmentStatusChangeNotification },
          { includeInARCollectionNotices: includeInARCollectionNotices },
          { invoiceNotification: invoiceNotification },
        ],
      },
    });
  } catch (error: any) {
    logger.error('Get profile info error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
