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
export const getFreightRateShiplifyLocationByAddress = async ({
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
      `<getFreightRateShiplifyLocationByAddress> address - ${address}, city - ${city}, state - ${state}, postal code - ${postalCode} error`,
      error,
    );
    return;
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
export const createFreightRateShiplifyLocation = async ({
  name,
  address,
  city,
  state,
  postalCode,
  shiplifyId,
  dockAccess,
  forklift,
  limitedAccessPickUp,
  limitedAccessDelivery,
  residential,
  commercial,
}: {
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  shiplifyId: string;
  dockAccess: string;
  forklift: string;
  limitedAccessPickUp: boolean;
  limitedAccessDelivery: boolean;
  residential: boolean;
  commercial: boolean;
}): Promise<void> => {
  try {
    await db.insert(shiplifyLocations).values({
      locationName: name,
      address,
      city,
      state,
      postalCode,
      shiplifyId,
      dockAccess,
      forklift,
      limitedAccessPickUp,
      limitedAccessDelivery,
      residential,
      commercial,
    });
  } catch (error) {
    logger.error(
      `<createFreightRateShiplifyLocation> address - ${address}, city - ${city}, state - ${state}, postal code - ${postalCode} error`,
      error,
    );
  }
};
