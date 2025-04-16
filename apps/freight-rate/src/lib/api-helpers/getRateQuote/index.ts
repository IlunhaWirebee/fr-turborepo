import { ShippingQuote, ShippingRequest } from '@/@types/TAI';
import { taiApiHelpers } from '@/lib/taiApiHelpers';

/**
 *  Fetches rate quotes from TAI API and filters out quotes from specific carriers.
 * @param {ShippingRequest} body - The shipping request object containing details for the rate quote request.
 * @returns {Promise<ShippingQuote[]>} - A promise that resolves to an array of filtered shipping quotes.
 */
export async function getFilteredRateQuotes(body: ShippingRequest): Promise<ShippingQuote[]> {
  const { getQuoteRateFromTai, getCarrierIdentifiersToHide } = taiApiHelpers();
  const quotes = await getQuoteRateFromTai({
    ...body,
    AuthenticationKey: process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
  });
  const carrierIdentifiersToHide = getCarrierIdentifiersToHide();

  return quotes.filter(
    (quote) => quote.carrierSCAC && !carrierIdentifiersToHide.includes(quote.carrierSCAC),
  );
}
