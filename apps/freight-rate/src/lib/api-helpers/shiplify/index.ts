import {
  CreateShiplifyLocation,
  PreparedShiplifyLocationResponse,
  ShiplifyLocationResponse,
} from '@/@types/shiplify';
import { createInternalShiplifyLocation } from '@/lib/api-helpers/shiplifyLocations';
import { logger } from '@/lib/services/logsApiProvider';
import axios from 'axios';

export const SHIPLIFY_API_URL = 'https://tariffs.shiplify.com/api/v2';
export const SHIPLIFY_CONFIDENCES = ['A1', 'A2'];
export const SHIPLIFY_LIMITED_ACCESS_CODES = ['LIM', 'LIMP', 'LIMD'];
export const SHIPLIFY_RESIDENTIAL_LOCATION_VALUE = 'residential';
export const SHIPLIFY_COMMERCIAL_LOCATION_VALUE = 'commercial';
export const SHIPLIFY_AMAZON_FULFILLMENT_CENTER = 'amazon-fulfillment-center';
export const SHIPLIFY_CONVENTION_CENTER = 'convention-center';

export const SHIPLIFY_YES = 'yes';
export const SHIPLIFY_NO = 'no';

/**
 * Check if the location has limited access code.
 * @param codes string[]
 * @returns boolean
 */
export const hasLimitedAccessCode = (codes: string[]): boolean =>
  codes.some((code) => SHIPLIFY_LIMITED_ACCESS_CODES.includes(code));

/**
 * Create Shiplify location.
 * @param location CreateShiplifyLocation
 * @returns PreparedShiplifyLocationResponse | undefined
 */
export async function createShiplifyLocation({
  location,
}: {
  location: CreateShiplifyLocation;
}): Promise<PreparedShiplifyLocationResponse | undefined> {
  logger.info('<createShiplifyLocation> params', {
    location: JSON.stringify(location),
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
      data: JSON.stringify(data),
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
    logger.error('<createShiplifyLocation> error creating Shiplify location', {
      error: JSON.stringify(error),
    });
    return;
  }
}

/**
 * Prepare Shiplify location response for frontend.
 * @param {ShiplifyLocationResponse | undefined} locationResponse
 * @returns
 */
export function prepareShiplifyLocationResponse(
  locationResponse: ShiplifyLocationResponse | undefined,
): PreparedShiplifyLocationResponse {
  let body: any = {
    limitedAccessPickUp: false,
    limitedAccessDelivery: false,
    appointment: false,
    tradeShow: false,
    residential: false,
    commercial: false,
    dockAccess: 'empty',
    forklift: 'empty',
  };

  if (!locationResponse) {
    return body;
  }

  if (
    'value' in locationResponse?.dock_access &&
    locationResponse.dock_access.value === SHIPLIFY_YES &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.dock_access.confidence)
  ) {
    body.dockAccess = true;
  }
  if (
    'value' in locationResponse?.dock_access &&
    locationResponse.dock_access.value === SHIPLIFY_NO &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.dock_access.confidence)
  ) {
    body.dockAccess = false;
  }
  if (
    'value' in locationResponse?.forklift &&
    locationResponse.forklift.value === SHIPLIFY_YES &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.forklift.confidence)
  ) {
    body.forklift = true;
  }
  if (
    'value' in locationResponse?.forklift &&
    locationResponse.forklift.value === SHIPLIFY_NO &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.forklift.confidence)
  ) {
    body.forklift = false;
  }

  if (
    locationResponse.tariff_items.shipper.codes.length &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.tariff_items.confidence) &&
    hasLimitedAccessCode(locationResponse.tariff_items.shipper.codes)
  ) {
    body.limitedAccessPickUp = true;
  }
  if (
    locationResponse.tariff_items.consignee.codes.length &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.tariff_items.confidence) &&
    hasLimitedAccessCode(locationResponse.tariff_items.consignee.codes)
  ) {
    body.limitedAccessDelivery = true;
  }
  if (
    locationResponse.location_types.values.length &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.location_types.confidence) &&
    locationResponse.location_types.values.includes(SHIPLIFY_RESIDENTIAL_LOCATION_VALUE)
  ) {
    body.residential = true;
  }
  if (
    locationResponse.location_types.values.length &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.location_types.confidence) &&
    locationResponse.location_types.values.includes(SHIPLIFY_COMMERCIAL_LOCATION_VALUE)
  ) {
    body.commercial = true;
  }
  if (
    locationResponse.location_types.values.length &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.location_types.confidence) &&
    locationResponse.location_types.values.includes(SHIPLIFY_AMAZON_FULFILLMENT_CENTER)
  ) {
    body.appointment = true;
  }

  if (
    locationResponse.location_types.values.length &&
    SHIPLIFY_CONFIDENCES.includes(locationResponse.location_types.confidence) &&
    locationResponse.location_types.values.includes(SHIPLIFY_CONVENTION_CENTER)
  ) {
    body.tradeShow = true;
  }

  return body;
}
