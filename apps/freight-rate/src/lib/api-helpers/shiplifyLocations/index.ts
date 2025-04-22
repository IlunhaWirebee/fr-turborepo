import { PreparedShiplifyLocationResponse } from '@/@types/shiplify';
import {
  hasLimitedAccessCode,
  SHIPLIFY_AMAZON_FULFILLMENT_CENTER,
  SHIPLIFY_COMMERCIAL_LOCATION_VALUE,
  SHIPLIFY_CONFIDENCES,
  SHIPLIFY_CONVENTION_CENTER,
  SHIPLIFY_NO,
  SHIPLIFY_RESIDENTIAL_LOCATION_VALUE,
  SHIPLIFY_YES,
} from '@/lib/api-helpers/shiplify';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { FreightRateShiplifyLocation, shiplifyLocations } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';

/**
 * Get a Shiplify location by address.
 * @param address string
 * @param city string
 * @param state string
 * @param postalCode string
 * @returns FreightRateShiplifyLocation | undefined
 */
export const getInternalShiplifyLocationByAddress = async ({
  address,
  city,
  state,
  postalCode,
}: {
  address: string;
  city: string;
  state: string;
  postalCode: string;
}): Promise<FreightRateShiplifyLocation | undefined> => {
  try {
    return await db.query.shiplifyLocations.findFirst({
      where: and(
        eq(shiplifyLocations.address, address),
        eq(shiplifyLocations.city, city),
        eq(shiplifyLocations.state, state),
        eq(shiplifyLocations.postalCode, postalCode),
      ),
    });
  } catch (error) {
    logger.error(
      `<getInternalShiplifyLocationByAddress> address - ${address}, city - ${city}, state - ${state}, postal code - ${postalCode} error`,
      error,
    );
    return;
  }
};

/**
 * Get a Shiplify location by Shiplify ID.
 * @param shiplifyId string
 * @returns FreightRateShiplifyLocation | undefined
 */
export const getInternalShiplifyLocationByShiplifyId = async (
  shiplifyId: string,
): Promise<FreightRateShiplifyLocation | undefined> => {
  try {
    return db.query.shiplifyLocations.findFirst({
      where: eq(shiplifyLocations.shiplifyId, shiplifyId),
    });
  } catch (error) {
    logger.error(
      `<getInternalShiplifyLocationByShiplifyId> shiplifyId - ${shiplifyId} error`,
      error,
    );
  }
};

/**
 * Create a new Shiplify location.
 * @param address string
 * @param city string
 * @param state string
 * @param postalCode string
 * @param shiplifyId string
 * @param dockAccess string
 * @param forklift string
 * @param limitedAccessPickUp boolean
 * @param limitedAccessDelivery boolean
 * @param residential boolean
 * @param commercial boolean
 * @returns void
 */
export const createInternalShiplifyLocation = async ({
  name,
  address,
  address2,
  city,
  state,
  postalCode,
  shiplifyId,
  tariffItemsConfidence,
  tariffItemsShipperCodes,
  tariffItemsConsigneeCodes,
  locationTypesConfidence,
  locationTypes,
  dockAccessConfidence,
  forkliftConfidence,
  dockAccess,
  forklift,
}: {
  name: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  postalCode: string;
  shiplifyId: string;
  dockAccess: string;
  forklift: string;
  tariffItemsConfidence: any;
  tariffItemsShipperCodes: string[];
  tariffItemsConsigneeCodes: string[];
  locationTypesConfidence: any;
  locationTypes: string[];
  dockAccessConfidence: any;
  forkliftConfidence: any;
}): Promise<void> => {
  try {
    await db.insert(shiplifyLocations).values({
      locationName: name,
      address,
      address2,
      city,
      state,
      postalCode,
      shiplifyId,
      tariffItemsConfidence,
      tariffItemsShipperCodes,
      tariffItemsConsigneeCodes,
      locationTypesConfidence,
      locationTypes,
      dockAccessConfidence,
      forkliftConfidence,
      dockAccess,
      forklift,
    });
  } catch (error) {
    logger.error(
      `<createInternalShiplifyLocation> address - ${address}, city - ${city}, state - ${state}, postal code - ${postalCode} error`,
      error,
    );
  }
};

/**
 * Update a Shiplify location by ID.
 * @param id number
 * @param values Partial<ShiplifyLocation>
 * @returns void
 */
export const updateInternalShiplifyLocationById = async ({
  id,
  values,
}: {
  id: number;
  values: Partial<FreightRateShiplifyLocation>;
}): Promise<void> => {
  try {
    await db.update(shiplifyLocations).set(values).where(eq(shiplifyLocations.id, id));
  } catch (error) {
    logger.error(`<updateInternalShiplifyLocationById> id - ${id} error`, error);
  }
};

/**
 * Prepare Freight rate Shiplify location response for frontend.
 * @param {ShiplifyLocationResponse | undefined} location
 * @returns {PreparedShiplifyLocationResponse}
 */
export function prepareInternalShiplifyLocation(
  location: FreightRateShiplifyLocation | undefined,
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

  if (!location) {
    return body;
  }

  if (
    location?.dockAccess &&
    location.dockAccess === SHIPLIFY_YES &&
    SHIPLIFY_CONFIDENCES.includes(location.dockAccessConfidence)
  ) {
    body.dockAccess = true;
  }
  if (
    location?.dockAccess &&
    location.dockAccess === SHIPLIFY_NO &&
    SHIPLIFY_CONFIDENCES.includes(location.dockAccessConfidence)
  ) {
    body.dockAccess = false;
  }
  if (
    location?.forklift &&
    location.forklift === SHIPLIFY_YES &&
    SHIPLIFY_CONFIDENCES.includes(location.forkliftConfidence)
  ) {
    body.forklift = true;
  }
  if (
    location?.forklift &&
    location.forklift === SHIPLIFY_NO &&
    SHIPLIFY_CONFIDENCES.includes(location.forkliftConfidence)
  ) {
    body.forklift = false;
  }

  if (
    location.tariffItemsShipperCodes?.length &&
    SHIPLIFY_CONFIDENCES.includes(location.tariffItemsConfidence) &&
    hasLimitedAccessCode(location.tariffItemsShipperCodes)
  ) {
    body.limitedAccessPickUp = true;
  }
  if (
    location.tariffItemsConsigneeCodes?.length &&
    SHIPLIFY_CONFIDENCES.includes(location.tariffItemsConfidence) &&
    hasLimitedAccessCode(location.tariffItemsConsigneeCodes)
  ) {
    body.limitedAccessDelivery = true;
  }
  if (
    location.locationTypes?.length &&
    SHIPLIFY_CONFIDENCES.includes(location.locationTypesConfidence) &&
    location.locationTypes.includes(SHIPLIFY_RESIDENTIAL_LOCATION_VALUE)
  ) {
    body.residential = true;
  }
  if (
    location.locationTypes.length &&
    SHIPLIFY_CONFIDENCES.includes(location.locationTypesConfidence) &&
    location.locationTypes.includes(SHIPLIFY_COMMERCIAL_LOCATION_VALUE)
  ) {
    body.commercial = true;
  }
  if (
    location.locationTypes.length &&
    SHIPLIFY_CONFIDENCES.includes(location.locationTypesConfidence) &&
    location.locationTypes.includes(SHIPLIFY_AMAZON_FULFILLMENT_CENTER)
  ) {
    body.appointment = true;
  }

  if (
    location.locationTypes.length &&
    SHIPLIFY_CONFIDENCES.includes(location.locationTypesConfidence) &&
    location.locationTypes.includes(SHIPLIFY_CONVENTION_CENTER)
  ) {
    body.tradeShow = true;
  }

  return body;
}
