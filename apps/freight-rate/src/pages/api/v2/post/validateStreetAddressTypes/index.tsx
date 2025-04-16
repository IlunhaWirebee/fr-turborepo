import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { createShiplifyLocation } from '@/lib/api-helpers/shiplify';
import {
  getInternalShiplifyLocationByAddress,
  prepareInternalShiplifyLocation,
} from '@/lib/api-helpers/shiplifyLocations';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { pickUpAddress, dropOffAddress } = req.body;

    if (!pickUpAddress || !dropOffAddress) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    await authMiddleware(req, res);

    const [internalPickUpAddressRes, internalDropOffAddressRes] = await Promise.all([
      getInternalShiplifyLocationByAddress({
        address: pickUpAddress.streetAddress,
        city: pickUpAddress.city,
        state: pickUpAddress.state,
        postalCode: pickUpAddress.zip,
      }),
      getInternalShiplifyLocationByAddress({
        address: dropOffAddress.streetAddress,
        city: dropOffAddress.city,
        state: dropOffAddress.state,
        postalCode: dropOffAddress.zip,
      }),
    ]);

    const pickUpAddressRes = prepareInternalShiplifyLocation(internalPickUpAddressRes);
    const dropOffAddressRes = prepareInternalShiplifyLocation(internalDropOffAddressRes);

    if (!internalPickUpAddressRes && !internalDropOffAddressRes) {
      const [shiplifyPickUpAddress, shiplifyDropOffAddress] = await Promise.all([
        createShiplifyLocation({
          location: {
            name: pickUpAddress.name,
            street_address: pickUpAddress.streetAddress,
            street_address2: pickUpAddress.streetAddress2,
            city: pickUpAddress.city,
            state: pickUpAddress.state,
            postal_code: pickUpAddress.zip,
          },
        }),
        createShiplifyLocation({
          location: {
            name: dropOffAddress.name,
            street_address: dropOffAddress.streetAddress,
            street_address2: dropOffAddress.streetAddress2,
            city: dropOffAddress.city,
            state: dropOffAddress.state,
            postal_code: dropOffAddress.zip,
          },
        }),
      ]);

      return res.status(200).json({
        success: true,
        pickUp: shiplifyPickUpAddress,
        dropOff: shiplifyDropOffAddress,
      });
    }
    if (internalPickUpAddressRes && internalDropOffAddressRes) {
      return res.status(200).json({
        success: true,
        pickUp: {
          limitedAccessPickUp: pickUpAddressRes.limitedAccessPickUp,
          limitedAccessDelivery: pickUpAddressRes.limitedAccessDelivery,
          residential: pickUpAddressRes.residential,
          commercial: pickUpAddressRes.commercial,
          dockAccess: pickUpAddressRes.dockAccess,
          forklift: pickUpAddressRes.forklift,
        },
        dropOff: {
          limitedAccessPickUp: dropOffAddressRes.limitedAccessPickUp,
          limitedAccessDelivery: dropOffAddressRes.limitedAccessDelivery,
          residential: dropOffAddressRes.residential,
          commercial: dropOffAddressRes.commercial,
          dockAccess: dropOffAddressRes.dockAccess,
          forklift: dropOffAddressRes.forklift,
        },
      });
    }
    if (internalPickUpAddressRes) {
      const shiplifyDropOffAddress = await createShiplifyLocation({
        location: {
          name: dropOffAddress.name,
          street_address: dropOffAddress.streetAddress,
          street_address2: dropOffAddress.streetAddress2,
          city: dropOffAddress.city,
          state: dropOffAddress.state,
          postal_code: dropOffAddress.zip,
        },
      });

      return res.status(200).json({
        success: true,
        pickUp: {
          limitedAccessPickUp: pickUpAddressRes.limitedAccessPickUp,
          limitedAccessDelivery: pickUpAddressRes.limitedAccessDelivery,
          residential: pickUpAddressRes.residential,
          commercial: pickUpAddressRes.commercial,
          dockAccess: pickUpAddressRes.dockAccess,
          forklift: pickUpAddressRes.forklift,
        },
        dropOff: shiplifyDropOffAddress,
      });
    }
    if (internalDropOffAddressRes) {
      const shiplifyPickUpAddress = await createShiplifyLocation({
        location: {
          name: pickUpAddress.name,
          street_address: pickUpAddress.streetAddress,
          street_address2: pickUpAddress.streetAddress2,
          city: pickUpAddress.city,
          state: pickUpAddress.state,
          postal_code: pickUpAddress.zip,
        },
      });

      return res.status(200).json({
        success: true,
        pickUp: shiplifyPickUpAddress,
        dropOff: {
          limitedAccessPickUp: dropOffAddressRes.limitedAccessPickUp,
          limitedAccessDelivery: dropOffAddressRes.limitedAccessDelivery,
          residential: dropOffAddressRes.residential,
          commercial: dropOffAddressRes.commercial,
          dockAccess: dropOffAddressRes.dockAccess,
          forklift: dropOffAddressRes.forklift,
        },
      });
    }
    return res.status(200).json({
      success: true,
      pickUp: null,
      dropOff: null,
    });
  } catch (error: any) {
    logger.warn('Validate street address warning', error);

    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(200).json({ error: 'An error occurred', success: false });
  }
};
