export const useIntNumber = (amount: number, compact?: boolean) => {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'decimal',
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const formattedAmount = formatter.format(amount ?? 0);

  return formattedAmount.split('.');
};
