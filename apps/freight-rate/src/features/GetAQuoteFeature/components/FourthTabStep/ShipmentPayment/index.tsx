import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';
import { QuotesBlockHeader, QuotesBlockMain, QuotesBlockSlot } from '../../../QuotesSlots';
import { Button } from '@/components/Shared/Button';
import { ArrowNarrowRight } from '@/components/Shared/Icons';
import { Formik, useFormikContext, FormikValues } from 'formik';
import { useMemo, useState } from 'react';
import { PaymentsListEmptyState } from '@/components/Dashboard/Payments/PaymentsListEmptyState';
import { PaymentsListSkeleton } from '@/components/Dashboard/Payments/PaymentsListSkeleton';
import { AddPaymentMethodModal } from '@/components/Dashboard/Payments/AddPaymentMethodModal';
import { SelectPaymentMethod } from '@/components/Dashboard/Payments/SelectPaymentMethod';
import { CreateShipmentLoader } from '../CreateShipmentLoader';
import { ShipmentCreationLoadingType } from '@/@types/QuoteForm';
import { usePayments } from '@/hooks/usePayments';
import { getPaymentProcessor, getStripePaymentMethodType } from '@/lib/helpers';
import { DWOLLA, DWOLLA_UNVERIFIED_CUSTOMER_WEEKLY_LIMIT } from '@/constants/dwolla';
import { PaymentDisclaimerModal } from '@/features/GetAQuoteFeature/components/FourthTabStep/PaymentDisclaimerModal';
import { Alert } from '@/components/Shared/Alert';
import { StripePaymentTypes } from '@/@types/Payments';
import { useShipmentPayments } from '@/features/GetAQuoteFeature/components/FourthTabStep/ShipmentPayment/useShipmentPayments';
import { useShipments } from '@/hooks/useShipments';

export const ShipmentPayment = () => {
  const parentFormikContext = useFormikContext<{ values: FormikValues }>();
  const { user } = useRecoilValue(userState);
  const { getAllCustomerPaymentMethods } = usePayments();
  const { createPaymentIntent, createDwollaTransfer } = useShipmentPayments();
  const { createShipment } = useShipments();
  const {
    isLoading,
    stripePaymentMethods,
    dwollaFundingSources,
    stripeCustomerId,
    defaultPaymentMethod,
    dwollaWeeklyTransactionsSum,
  } = getAllCustomerPaymentMethods();

  const [addModalState, setAddModalState] = useState(false);
  const [shipmentModalLoading, setShipmentModalLoading] = useState(false);
  const [disclaimerModalState, setPaymentDisclaimerModalState] = useState(false);
  const [disclaimerAcceptState, setAcceptDisclaimerState] = useState(false);
  const [shipmentModalLoadingType, setShipmentModalLoadingType] =
    useState<ShipmentCreationLoadingType>(ShipmentCreationLoadingType.PaymentIntentCreation);

  return (
    <div>
      <Formik
        initialValues={{
          error: '',
          paymentMethod: '',
          lastAddedPaymentMethod: '',
        }}
        onSubmit={async (values, { setFieldError }) => {
          if (!values['paymentMethod']) {
            setFieldError('error', 'Please select a payment method');
            return;
          }

          if (!disclaimerAcceptState) {
            setPaymentDisclaimerModalState(true);
            return;
          }

          const paymentProcessor = getPaymentProcessor(values['paymentMethod'], [
            ...stripePaymentMethods,
            ...dwollaFundingSources,
          ]);
          try {
            if (!window.Stripe) {
              return;
            }

            setShipmentModalLoading(true);
            setShipmentModalLoadingType(ShipmentCreationLoadingType.PaymentIntentCreation);

            if (paymentProcessor === DWOLLA) {
              const transactionId = await createDwollaTransfer(
                values['paymentMethod'],
                parentFormikContext.values['carrierItem'].priceTotal,
              );

              setTimeout(() => {
                setShipmentModalLoadingType(ShipmentCreationLoadingType.ShipmentCreation);
              }, 5000);

              createShipment({
                formData: parentFormikContext.values,
                customerId: user?.customerId as string,
                paymentIntent: null,
                setShipmentLoadingState: setShipmentModalLoading,
                setShipmentLoadingType: setShipmentModalLoadingType,
                dwollaTransactionId: transactionId,
              });
              return;
            }

            const stripePaymentMethodType = getStripePaymentMethodType(
              values['paymentMethod'],
              stripePaymentMethods,
            );

            let paymentIntent: any;

            if (stripePaymentMethodType === StripePaymentTypes.US_BANK_ACCOUNT) {
              const response = await createPaymentIntent(
                values['paymentMethod'],
                parentFormikContext.values['carrierItem'].priceTotal,
                stripeCustomerId || '',
                false,
              );
              paymentIntent = response.paymentIntent;
            }
            if (stripePaymentMethodType === StripePaymentTypes.CARD) {
              const response = await createPaymentIntent(
                values['paymentMethod'],
                parentFormikContext.values['carrierItem'].priceTotal,
                stripeCustomerId || '',
                true,
              );
              paymentIntent = response.paymentIntent;
              if (paymentIntent?.status !== 'requires_capture') {
                const stripe = window.Stripe(
                  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string,
                );

                const { error } = await stripe.confirmCardPayment(
                  paymentIntent.client_secret as string,
                );

                if (error) {
                  setShipmentModalLoadingType(ShipmentCreationLoadingType.ThreeDSecureError);
                  return;
                }
              }
            }

            setTimeout(() => {
              setShipmentModalLoadingType(ShipmentCreationLoadingType.ShipmentCreation);
            }, 5000);
            createShipment({
              formData: parentFormikContext.values,
              customerId: user?.customerId as string,
              paymentIntent,
              setShipmentLoadingState: setShipmentModalLoading,
              setShipmentLoadingType: setShipmentModalLoadingType,
              stripePaymentType: stripePaymentMethodType,
            });
          } catch (error: any) {
            console.error('error', error);
            if (error?.response?.data.error === 'StripeCardError') {
              setShipmentModalLoadingType(ShipmentCreationLoadingType.ThreeDSecureError);
              return;
            }
            setFieldError('error', 'Payment failed. Please try again later');
            setShipmentModalLoading(false);
          }
        }}
      >
        {({ isSubmitting, errors, submitForm, setFieldValue, values }) => {
          const paymentMethods = [...stripePaymentMethods, ...dwollaFundingSources];
          const paidDwollaAmountWithCurrentShipmentAmount =
            parentFormikContext.values['carrierItem'].priceTotal + dwollaWeeklyTransactionsSum;
          const isDwollaLimitReached =
            paidDwollaAmountWithCurrentShipmentAmount >= DWOLLA_UNVERIFIED_CUSTOMER_WEEKLY_LIMIT;

          useMemo(() => {
            const filteredPaymentMethods = isDwollaLimitReached
              ? paymentMethods.filter((paymentMethod) => {
                  return paymentMethod.paymentProcessor !== DWOLLA;
                })
              : paymentMethods;

            const defaultPaymentMethodItem = filteredPaymentMethods?.find((paymentMethod) => {
              return paymentMethod.pmId === defaultPaymentMethod;
            });
            if (defaultPaymentMethodItem && !values['lastAddedPaymentMethod']) {
              setFieldValue('paymentMethod', defaultPaymentMethodItem.pmId);
            }
            if (values['lastAddedPaymentMethod']) {
              const paymentProcessor = getPaymentProcessor(values['paymentMethod'], paymentMethods);

              if (paymentProcessor === DWOLLA && isDwollaLimitReached) {
                return;
              }
              setFieldValue('paymentMethod', values['lastAddedPaymentMethod']);
            }
          }, [defaultPaymentMethod]);

          return (
            <>
              <QuotesBlockSlot>
                <QuotesBlockHeader className="flex justify-between items-center">
                  <h2 className="text-lg text-gray-900 font-semibold">Payment method</h2>
                </QuotesBlockHeader>
                <QuotesBlockMain className="w-full sm:flex-col">
                  {isLoading && (
                    <PaymentsListSkeleton
                      items={Array.from(Array(3).keys())}
                      user={null}
                      className="sm:grid-cols-1"
                    />
                  )}
                  {!isLoading && !paymentMethods?.length && (
                    <PaymentsListEmptyState
                      setAddModalState={() => setAddModalState(true)}
                      user={user}
                      showBorder={false}
                    />
                  )}

                  {!isLoading && (
                    <SelectPaymentMethod
                      paymentMethods={paymentMethods || []}
                      defaultPaymentMethod={defaultPaymentMethod || ''}
                      isDwollaLimitReached={isDwollaLimitReached}
                    />
                  )}
                  {user?.isAdminUser === 'true' && !isLoading && !!paymentMethods.length && (
                    <div className="flex">
                      <Button
                        variant="link-secondary"
                        onClick={() => setAddModalState(true)}
                        className="mt-4 h-auto w-auto p-0"
                      >
                        Add new payment method
                      </Button>
                    </div>
                  )}
                </QuotesBlockMain>
              </QuotesBlockSlot>
              {errors['error'] && (
                <Alert variant="error" title={''} text={errors['error']} className="mb-4" />
              )}

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="tertiary"
                  className="flex gap-2 w-[200px]"
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                  onClick={submitForm}
                >
                  Next <ArrowNarrowRight className="w-5 h-5 text-white" />
                </Button>
              </div>
              {!isLoading && user?.isAdminUser === 'true' && (
                <AddPaymentMethodModal
                  addModalState={addModalState}
                  setAddModalState={setAddModalState}
                  customerHavePaymentMethods={!!paymentMethods.length}
                  stripeCustomerId={stripeCustomerId}
                  setPaymentMethod={(paymentMethodId) => {
                    setFieldValue('lastAddedPaymentMethod', paymentMethodId);
                  }}
                />
              )}
              <PaymentDisclaimerModal
                modalState={disclaimerModalState}
                onCloseModal={() => setPaymentDisclaimerModalState(false)}
                onAccept={() => {
                  setPaymentDisclaimerModalState(false);
                  setAcceptDisclaimerState(true);
                  submitForm();
                }}
              />
            </>
          );
        }}
      </Formik>

      <CreateShipmentLoader
        shipmentLoadingType={shipmentModalLoadingType}
        modalState={shipmentModalLoading}
        onCloseModal={() => setShipmentModalLoading(false)}
      />
    </div>
  );
};
