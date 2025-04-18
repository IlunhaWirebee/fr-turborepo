import { useMemo } from 'react';

export const useFilterQuotes = ({ values, quotes, guaranteedQuotes }) => {
  function getFilteredQuotes(arr: any[]) {
    return Array.from(new Set(arr));
  }

  const quotesList = useMemo(() => {
    if (!quotes || !quotes.length) {
      return [];
    }
    if (values['filter-by-guaranteed']) {
      if (values['sort-by'] === 'best-price') {
        const bestPriceSortedQuotes = guaranteedQuotes.sort((a, b) => a.priceTotal - b.priceTotal);
        return getFilteredQuotes(bestPriceSortedQuotes);
      }
      const bestDeliveryTimeSortedQuotes = guaranteedQuotes
        .filter((item) => item.transitTime !== 0)
        .sort((a, b) => a.transitTime - b.transitTime);

      return getFilteredQuotes([
        ...bestDeliveryTimeSortedQuotes,
        ...guaranteedQuotes.filter((item) => item.transitTime !== 0),
      ]);
    }

    if (values['sort-by'] === 'best-price') {
      const bestPriceSortedQuotes = quotes.sort((a, b) => a.priceTotal - b.priceTotal);
      return getFilteredQuotes(bestPriceSortedQuotes);
    }
    const bestDeliveryTimeSortedQuotes = quotes
      .filter((item) => item.transitTime !== 0)
      .sort((a, b) => a.transitTime - b.transitTime);
    return getFilteredQuotes([
      ...bestDeliveryTimeSortedQuotes,
      ...quotes.filter((item) => item.transitTime === 0),
    ]);
  }, [
    values['sort-by'],
    values['filter-by-guaranteed'],
    quotes,
    getFilteredQuotes,
    guaranteedQuotes,
  ]);

  return { quotesList };
};
