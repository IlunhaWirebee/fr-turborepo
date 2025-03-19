import { RadioBoxSecondary } from '@/components/Shared/RadioBox';
import { DwollaPaymentData, StripePaymentData } from '@/components/Shared/PaymentData';
import { DWOLLA, STRIPE, UNVERIFIED_FS } from '@/constants/dwolla';

export const SelectPaymentMethod = ({
  paymentMethods,
  defaultPaymentMethod,
  isDwollaLimitReached,
}: {
  paymentMethods: any[];
  defaultPaymentMethod: string;
  isDwollaLimitReached: boolean;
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
            disabled={
              (paymentMethod.paymentProcessor === DWOLLA &&
                paymentMethod.status === UNVERIFIED_FS) ||
              (paymentMethod.paymentProcessor === DWOLLA && isDwollaLimitReached)
            }
          >
            {paymentMethod.paymentProcessor === STRIPE && (
              <StripePaymentData paymentData={paymentMethod} className="p-0 items-start" />
            )}
            {paymentMethod.paymentProcessor === DWOLLA && (
              <DwollaPaymentData
                paymentData={{
                  accountNumber: paymentMethod.accountNumber,
                  bankLogoUrl: paymentMethod.bankLogoUrl,
                  bankName: paymentMethod.bankName,
                  type: paymentMethod.type,
                  status: paymentMethod.status,
                }}
                isDwollaLimitReached={isDwollaLimitReached}
                className="p-0 items-start"
              />
            )}
          </RadioBoxSecondary>
        );
      })}
    </div>
  );
};
