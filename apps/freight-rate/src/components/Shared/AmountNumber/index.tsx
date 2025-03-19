import { useIntNumber } from '@/hooks/useIntNumber';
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

export const AmountNumber = ({
  amount,
  className,
  bodyClassName,
  coinsClassName,
  suffix,
  compact,
}: AmountProps) => {
  const [body, coins] = useIntNumber(amount, compact);

  return (
    <div className={cn(className)}>
      <span className={bodyClassName}>
        {suffix}
        {body}
      </span>
      {!compact && <span className={coinsClassName}>.{coins}</span>}
    </div>
  );
};
