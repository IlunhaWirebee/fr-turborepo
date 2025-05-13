import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { deleteRateQuoteByQuoteTableId, insertRateQuote } from '@/lib/api-helpers/rateQuotes';
import { deleteItemCatalogByQuoteTableId, insertItemCatalog } from '@/lib/api-helpers/itemCatalog';
import { insertQuoteItem, updateQuoteItemById } from '@/lib/api-helpers/quoteItems';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const {
      id,
      shipmentType,
      originZip,
      originState,
      originCity,
      destinationZip,
      destinationCity,
      destinationState,
      origin,
      destination,
      originPositionsLatitude,
      originPositionsLongitude,
      destinationPositionsLatitude,
      destinationPositionsLongitude,
      originCountry,
      destinationCountry,
      distance,
      units,
      stackable,
      originAccessorials,
      destinationAccessorials,
      originAccessorialBusinesDockAndForkliftSelected,
      destinationAccessorialBusinesDockAndForkliftSelected,
      originAccessorialsType,
      destinationAccessorialsType,
      pickUpDate,
      mawbNumber,
      loadReleaseNumber,
      hawbNumber,
      lastFreeDay,
      lineItems,
      carrierSCAC,
      carrierName,
      tariffDescription,
      transitTime,
      serviceLevel,
      priceLineHaul,
      priceFuelSurcharge,
      priceAccessorials,
      priceTotal,
      pricingInstructions,
      usedLiabilityCoverage,
      newLiabilityCoverage,
      tsaCompliance,
      apiQuoteNumber,
    } = req.body;

    if (
      !shipmentType ||
      !originZip ||
      !destinationZip ||
      !origin ||
      !destination ||
      !originPositionsLatitude ||
      !originPositionsLongitude ||
      !destinationPositionsLatitude ||
      !destinationPositionsLongitude ||
      !originCountry ||
      !destinationCountry ||
      !distance ||
      !units ||
      !pickUpDate
    ) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const companyId = userData.customerId;
    const staffId = userData.staffId;
    const auth0UserId = userData.sub;

    const airportData = {
      mawbNumber,
      loadReleaseNumber,
      hawbNumber,
      lastFreeDay,
    };

    const quoteItemsValues = {
      auth0UserId,
      companyId,
      staffId,
      shipmentType,
      originZip,
      originState,
      originCity,
      destinationZip,
      destinationCity,
      destinationState,
      origin,
      destination,
      originPositionsLatitude,
      originPositionsLongitude,
      destinationPositionsLatitude,
      destinationPositionsLongitude,
      originCountry,
      destinationCountry,
      distance,
      units,
      stackable,
      originAccessorials,
      destinationAccessorials,
      originAccessorialBusinesDockAndForkliftSelected,
      destinationAccessorialBusinesDockAndForkliftSelected,
      originAccessorialsType,
      destinationAccessorialsType,
      pickUpDate,
    };

    const quoteItemsBody =
      originAccessorialsType === '68' ? { ...quoteItemsValues, ...airportData } : quoteItemsValues;

    const rateQuoteValues = {
      companyId,
      staffId,
      auth0UserId,
      carrierSCAC,
      carrierName,
      tariffDescription,
      transitTime,
      serviceLevel,
      priceLineHaul,
      priceFuelSurcharge,
      priceAccessorials,
      priceTotal,
      pricingInstructions,
      usedLiabilityCoverage,
      newLiabilityCoverage,
      tsaCompliance,
      apiQuoteNumber,
    };

    if (!id) {
      const insertId = await insertQuoteItem(quoteItemsBody);
      if (!insertId) {
        throw new Error('Error while creating quote');
      }

      await insertItemCatalogValues(lineItems, insertId, companyId, staffId, auth0UserId);
      await insertRateQuote({ ...rateQuoteValues, quoteTableId: Number(insertId) });
      return res.status(200).json({
        success: true,
        id: insertId,
      });
    }

    await Promise.all([
      updateQuoteItemById({
        id,
        body: {
          ...quoteItemsBody,
        },
      }),
      deleteItemCatalogByQuoteTableId(id),
      deleteRateQuoteByQuoteTableId(id),
    ]);

    await insertItemCatalogValues(lineItems, id, companyId, staffId, auth0UserId);
    await insertRateQuote({ ...rateQuoteValues, quoteTableId: Number(id) });

    return res.status(200).json({
      success: true,
      id,
    });
  } catch (error: any) {
    logger.error('Save quote error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

async function insertItemCatalogValues(lineItems, insertId, companyId, staffId, auth0UserId) {
  const itemCatalogValues = lineItems.map((item: any) => {
    const { createdAt, updatedAt, ...restItem } = item;
    return {
      ...restItem,
      quoteTableId: insertId,
      companyId,
      staffId,
      auth0UserId,
      quoteLineItem: true,
      packaging: item.packaging.includes('120') ? '120' : item.packaging,
    };
  });
  await insertItemCatalog(itemCatalogValues);
}
