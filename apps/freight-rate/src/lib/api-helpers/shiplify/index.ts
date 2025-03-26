import {
  CreateShiplifyLocation,
  PreparedShiplifyLocationResponse,
  ShiplifyLocationResponse,
} from '@/@types/shiplify';
import { createInternalShiplifyLocation } from '@/lib/api-helpers/shiplifyLocations';
import { logger } from '@/lib/services/logsApiProvider';
import axios from 'axios';

export const SHIPLIFY_API_URL = 'https://tariffs.shiplify.com/api/v2';

export async function createShiplifyLocation({
  location,
}: {
  location: CreateShiplifyLocation;
}): Promise<PreparedShiplifyLocationResponse | undefined> {
  logger.info('<createShiplifyLocation> params', {
    location,
  });

  try {
    const { name, street_address, city, state, postal_code, street_address2 } = location;
    const { data } = await axios.post(
      `${SHIPLIFY_API_URL}/locations`,
      {
        location: {
          name,
          street_address,
          street_address2,
          city,
          state,
          postal_code,
          include_dock_access: true,
          include_tariff_items: true,
          include_location_types: true,
          webhook_url: `${process.env.NEXT_PUBLIC_API_ENDPOINT_URL}/api/v2/post/shiplify/updateLocationWebhook/`,
        },
      },
      {
        headers: {
          'X-Api-Token': `${process.env.NEXT_PRIVATE_SHIPLIFY_API_KEY}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Host: 'tariffs.shiplify.com',
        },
      },
    );
    logger.info('<createShiplifyLocation> created Shiplify location', {
      data,
    });

    createInternalShiplifyLocation({
      name,
      address: street_address,
      address2: street_address2 || '',
      city: city,
      state: state,
      postalCode: postal_code,
      shiplifyId: data?.id || '',
      tariffItemsConfidence: data?.tariff_items?.confidence || '',
      tariffItemsShipperCodes: data?.tariff_items?.shipper?.codes || [],
      tariffItemsConsigneeCodes: data?.tariff_items?.consignee?.codes || [],
      locationTypesConfidence: data?.location_types?.confidence || '',
      locationTypes: data?.location_types?.values || [],
      dockAccessConfidence: data?.dock_access?.confidence || '',
      forkliftConfidence: data?.forklift?.confidence || '',
      dockAccess: data?.dock_access?.value || '',
      forklift: data?.forklift?.value || '',
    });

    const parsedResponse = prepareShiplifyLocationResponse(data);

    return parsedResponse;
  } catch (error) {
    logger.error('<createShiplifyLocation> error creating Shiplify location', error);
    return;
  }
}

/**
 * Prepare Shiplify location response
 * @param {ShiplifyLocationResponse | undefined} locationResponse
 * @returns
 */
export function prepareShiplifyLocationResponse(
  locationResponse: ShiplifyLocationResponse | undefined,
): PreparedShiplifyLocationResponse {
  let body: any = {
    limitedAccessPickUp: false,
    limitedAccessDelivery: false,
    residential: false,
    commercial: false,
    dockAccess: 'empty',
    forklift: 'empty',
  };

  if (!locationResponse) {
    return body;
  }

  const confidences = ['A1', 'A2'];
  const limitedAccessCodes = ['LIM', 'LIMP', 'LIMD'];
  const residentialLocationValue = 'residential';
  const commercialLocationValue = 'commercial';

  if (
    'value' in locationResponse?.dock_access &&
    locationResponse.dock_access.value === 'yes' &&
    confidences.includes(locationResponse.dock_access.confidence)
  ) {
    body.dockAccess = true;
  }
  if (
    'value' in locationResponse?.dock_access &&
    locationResponse.dock_access.value === 'no' &&
    confidences.includes(locationResponse.dock_access.confidence)
  ) {
    body.dockAccess = false;
  }
  if (
    'value' in locationResponse?.forklift &&
    locationResponse.forklift.value === 'yes' &&
    confidences.includes(locationResponse.forklift.confidence)
  ) {
    body.forklift = true;
  }
  if (
    'value' in locationResponse?.forklift &&
    locationResponse.forklift.value === 'no' &&
    confidences.includes(locationResponse.forklift.confidence)
  ) {
    body.forklift = false;
  }

  if (
    locationResponse.tariff_items.shipper.codes.length &&
    confidences.includes(locationResponse.tariff_items.confidence) &&
    limitedAccessCodes.includes(locationResponse.tariff_items.shipper.codes[0])
  ) {
    body.limitedAccessPickUp = true;
  }
  if (
    locationResponse.tariff_items.consignee.codes.length &&
    confidences.includes(locationResponse.tariff_items.confidence) &&
    limitedAccessCodes.includes(locationResponse.tariff_items.consignee.codes[0])
  ) {
    body.limitedAccessDelivery = true;
  }
  if (
    locationResponse.location_types.values.length &&
    confidences.includes(locationResponse.location_types.confidence) &&
    locationResponse.location_types.values.includes(residentialLocationValue)
  ) {
    body.residential = true;
  }
  if (
    locationResponse.location_types.values.length &&
    confidences.includes(locationResponse.location_types.confidence) &&
    locationResponse.location_types.values.includes(commercialLocationValue)
  ) {
    body.commercial = true;
  }

  return body;
}
