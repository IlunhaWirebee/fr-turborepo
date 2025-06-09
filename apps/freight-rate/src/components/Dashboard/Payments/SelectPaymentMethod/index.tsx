import { RadioBoxSecondary } from '@/components/Shared/RadioBox';
import { StripePaymentData } from '@/components/Shared/PaymentData';

export const SelectPaymentMethod = ({
  paymentMethods,
  defaultPaymentMethod,
}: {
  paymentMethods: any[];
  defaultPaymentMethod: string;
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
    </div>
  );
};
