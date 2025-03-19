export const useCurrency = (amount: number, compact?: boolean) => {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact ? 'compact' : 'standard',
  });

  const formattedAmount = formatter.format(amount ?? 0);

  return formattedAmount.split('.');
};
