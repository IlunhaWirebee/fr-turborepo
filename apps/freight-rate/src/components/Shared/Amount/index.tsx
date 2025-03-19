import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/lib/utils';

type AmountProps = {
  compact?: boolean;
  amount: number;
  className?: string;
  bodyClassName?: string;
  coinsClassName?: string;
  suffix?: string;
  hideCoins?: boolean;
  paddingAfterSuffix?: boolean;
};

export const Amount = ({
  amount,
  className,
  bodyClassName,
  coinsClassName,
  suffix,
  compact,
  hideCoins = false,
  paddingAfterSuffix = false,
}: AmountProps) => {
  const [body, coins] = useCurrency(amount, compact);

  return (
    <div className={cn(className)}>
      <span className={bodyClassName}>
        {suffix}
        {paddingAfterSuffix ? `${body[0]} ${body.substring(1)}` : body}
      </span>
      {!hideCoins && !compact && <span className={coinsClassName}>.{coins}</span>}
    </div>
  );
};
