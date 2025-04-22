import { Button } from '@/components/Shared/Button';
import { StripePaymentData } from '@/components/Shared/PaymentData';
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from '@/components/Shared/Tooltip';
import { cn } from '@/lib/utils';
import { PaymentsListEmptyState } from '@/components/Dashboard/Payments/PaymentsListEmptyState';
import { PaymentsListSkeleton } from '@/components/Dashboard/Payments/PaymentsListSkeleton';
import { RemovePaymentMethod } from '../RemovePaymentMethod';
import { useMakePaymentMethodAsPrimary } from '@/hooks/usePayments';
import { STRIPE } from '@/constants/dwolla';
import { StripePaymentItemProps } from '@/@types/Payments';
import { Fragment } from 'react';
import { DwollaNoAvailableModal } from '@/components/Dashboard/Payments/DwollaNoAvailableModal';

export const PaymentsScreen = ({
  setAddModalState,
  setDeleteModalState,
  setInitialValues,
  user,
  paymentMethods,
  isLoading,
  defaultPaymentMethod,
}) => {
  const { isMakingPaymentMethodAsDefaultLoading, makePaymentMethodAsPrimary } =
    useMakePaymentMethodAsPrimary();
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
    <>
      <div className="pt-12">
        {isLoading && <PaymentsListSkeleton items={Array.from(Array(3).keys())} user={user} />}
        {!isLoading && sortedPaymentMethods?.length === 0 && (
          <PaymentsListEmptyState setAddModalState={() => setAddModalState(true)} user={user} />
        )}
        {!isLoading && sortedPaymentMethods?.length > 0 && (
          <div
            className={cn(
              'grid gap-5 sm:grid-cols-2',
              isMakingPaymentMethodAsDefaultLoading && 'opacity-60 pointer-events-none',
            )}
          >
            {sortedPaymentMethods.map((paymentMethod, index) => {
              const isPrimary = paymentMethod.pmId === defaultPaymentMethod;

              return (
                <Fragment key={paymentMethod.id}>
                  {paymentMethod.paymentProcessor === STRIPE && (
                    <StripePaymentItem
                      paymentMethod={paymentMethod}
                      setDeleteModalState={setDeleteModalState}
                      setInitialValues={setInitialValues}
                      isPrimary={isPrimary}
                      user={user}
                      isMakingPaymentMethodAsDefaultLoading={isMakingPaymentMethodAsDefaultLoading}
                      makePaymentMethodAsPrimary={makePaymentMethodAsPrimary}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        )}
      </div>
      <DwollaNoAvailableModal />
    </>
  );
};

const StripePaymentItem = ({
  paymentMethod,
  setDeleteModalState,
  setInitialValues,
  isPrimary,
  user,
  isMakingPaymentMethodAsDefaultLoading,
  makePaymentMethodAsPrimary,
}: StripePaymentItemProps) => {
  return (
    <div
      className={cn(
        'w-full border rounded-xl border-gray-200 bg-white p-4 flex sm:items-center justify-between sm:flex-row flex-col gap-3 sm:gap-0',
        isPrimary ? 'border-freight-rate-primary-600 p-[15px] border-2' : 'border-gray-200',
      )}
      key={paymentMethod.id}
    >
      <div key={paymentMethod.id}>
        <StripePaymentData paymentData={paymentMethod} className="p-0 items-start" />
      </div>
      {user?.isAdminUser === 'true' && (
        <div className="flex gap-3">
          <RemovePaymentMethod
            paymentMethod={paymentMethod}
            setDeleteModalState={setDeleteModalState}
            setInitialValues={setInitialValues}
          />
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="link-secondary"
                  className="p-0 group/pm h-auto"
                  onClick={async () => {
                    if (isPrimary) {
                      return;
                    }
                    const last4 = paymentMethod?.card?.last4 || paymentMethod.us_bank_account.last4;
                    const paymentMethodType = paymentMethod?.card ? 'card' : 'bank account';
                    await makePaymentMethodAsPrimary(paymentMethod.id, last4, paymentMethodType);
                  }}
                >
                  {isPrimary ? (
                    <div className="text-gray-300">Primary method</div>
                  ) : (
                    <div className="text-golden-700 group-hover/pm:text-golder-800">
                      Make primary
                    </div>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="left"
                className={cn(
                  'bg-gray-900 text-white',
                  isMakingPaymentMethodAsDefaultLoading && 'hidden',
                  isPrimary && 'hidden',
                )}
              >
                <div className=" bg-gray-900 text-white text-xs">
                  <div className="font-semibold">Make payment method as primary</div>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}
    </div>
  );
};
