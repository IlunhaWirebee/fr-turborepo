import { CreateShipmentBody } from '@/@types/TAI';
import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { initShipmentCreation } from '@/lib/api-helpers/shipments/createShipment';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const {
    shipmentBody,
    quoteId,
    carrierRate,
    paymentIntent,
    getQuoteRateRequest,
    getQuoteRateResponse,
    stripePaymentType,
    disclaimerId,
    paymentTerms,
    isNetPayment,
  }: CreateShipmentBody = req.body;

  try {
    if (!shipmentBody.shipmentType || !shipmentBody.carrierSCAC) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    logger.info(`User ${userData.email} tries to create shipment with:`, {
      shipmentBody,
      carrierRate,
      getQuoteRateRequest,
      getQuoteRateResponse,
    });

    const companyId = userData.customerId;
    const staffId = userData.staffId;
    const auth0UserId = userData.sub;

    initShipmentCreation(
      shipmentBody,
      quoteId,
      carrierRate,
      paymentIntent,
      userData,
      companyId,
      staffId,
      auth0UserId,
      getQuoteRateRequest,
      getQuoteRateResponse,
      stripePaymentType,
      disclaimerId,
      paymentTerms,
      isNetPayment,
    );
    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
