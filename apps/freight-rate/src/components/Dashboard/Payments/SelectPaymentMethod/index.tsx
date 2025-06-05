import { RadioBoxSecondary } from '@/components/Shared/RadioBox';
import { StripePaymentData } from '@/components/Shared/PaymentData';
import { UserPaymentTerms } from '@/server/db/schema';
import { CalendarClock } from 'lucide-react';

export const SelectPaymentMethod = ({
  paymentMethods,
  defaultPaymentMethod,
  orgPaymentTerms,
}: {
  paymentMethods: any[];
  defaultPaymentMethod: string;
  orgPaymentTerms?: string;
}) => {
  const sortedPaymentMethods = [...paymentMethods].sort((a, b) => {
    if (a.pmId === defaultPaymentMethod) {
      return -1;
    }
    if (b.pmId === defaultPaymentMethod) {
      return 1;
    }
    return 0;
  });
  return (
    <div className="grid gap-4 grid-rows-[auto]">
      {sortedPaymentMethods.map((paymentMethod, index) => {
        return (
          <RadioBoxSecondary
            key={`paymentMethod-${index}`}
            name="paymentMethod"
            value={paymentMethod.pmId}
          >
            <StripePaymentData paymentData={paymentMethod} className="p-0 items-start" />
          </RadioBoxSecondary>
        );
      })}
      {orgPaymentTerms && orgPaymentTerms !== UserPaymentTerms.PREPAID ? (
        <RadioBoxSecondary name="paymentMethod" value={orgPaymentTerms}>
          <div className={'flex gap-3 items-center text-base font-medium h-auto'}>
            <CalendarClock className="w-5 h-5" />
            {orgPaymentTerms.split('_').join(' ')}
          </div>
        </RadioBoxSecondary>
      ) : null}
    </div>
  );
};
