import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';
import { QuotesBlockHeader, QuotesBlockMain, QuotesBlockSlot } from '../../../QuotesSlots';
import { Button } from '@/components/Shared/Button';
import { ArrowNarrowRight } from '@/components/Shared/Icons';
import { Formik, useFormikContext, FormikValues } from 'formik';
import { useCallback, useMemo, useRef, useState } from 'react';
import { PaymentsListEmptyState } from '@/components/Dashboard/Payments/PaymentsListEmptyState';
import { PaymentsListSkeleton } from '@/components/Dashboard/Payments/PaymentsListSkeleton';
import { AddPaymentMethodModal } from '@/components/Dashboard/Payments/AddPaymentMethodModal';
import { SelectPaymentMethod } from '@/components/Dashboard/Payments/SelectPaymentMethod';
import { CreateShipmentLoader } from '../CreateShipmentLoader';
import { ShipmentCreationLoadingType } from '@/@types/QuoteForm';
import { usePayments } from '@/hooks/usePayments';
import { getStripePaymentMethodType } from '@/lib/helpers';
import { PaymentDisclaimerModal } from '@/features/GetAQuoteFeature/components/FourthTabStep/PaymentDisclaimerModal';
import { Alert } from '@/components/Shared/Alert';
import { StripePaymentTypes } from '@/@types/Payments';
import { useShipmentPayments } from '@/features/GetAQuoteFeature/components/FourthTabStep/ShipmentPayment/useShipmentPayments';
import { useShipments } from '@/hooks/useShipments';
import { useGetUserPaymentTerms } from '@/hooks/useUser';
import { UserPaymentTerms } from '@/server/db/schema';
import { RadioBoxSecondary } from '@/components/Shared/RadioBox';
import { CalendarClock } from 'lucide-react';

export const ShipmentPayment = () => {
  const parentFormikContext = useFormikContext<{ values: FormikValues }>();
  const setParentFormikValue = parentFormikContext.setFieldValue;
  const { user } = useRecoilValue(userState);
  const { getAllCustomerPaymentMethods } = usePayments();
  const { createPaymentIntent } = useShipmentPayments();
  const { createShipment } = useShipments();
  const { isLoading, stripePaymentMethods, stripeCustomerId, defaultPaymentMethod } =
    getAllCustomerPaymentMethods();

  const [addModalState, setAddModalState] = useState(false);
  const [shipmentModalLoading, setShipmentModalLoading] = useState(false);
  const [disclaimerModalState, setPaymentDisclaimerModalState] = useState(false);
  const acceptDisclaimerRef = useRef(false);
  const [shipmentModalLoadingType, setShipmentModalLoadingType] =
    useState<ShipmentCreationLoadingType>(ShipmentCreationLoadingType.PaymentIntentCreation);
  const { paymentTerms } = useGetUserPaymentTerms();

  const submitForm = useCallback(
    async (values, { setFieldError }) => {
      if (!values['paymentMethod']) {
        setFieldError('error', 'Please select a payment method');
        return;
      }

      if (!acceptDisclaimerRef.current) {
        setPaymentDisclaimerModalState(true);
        return;
      }

      try {
        if (!window.Stripe) {
          return;
        }

        setShipmentModalLoading(true);

        if (paymentTerms === UserPaymentTerms.PREPAID) {
          setShipmentModalLoadingType(ShipmentCreationLoadingType.PaymentIntentCreation);
        } else {
          setShipmentModalLoadingType(ShipmentCreationLoadingType.ShipmentCreation);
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
            const stripe = window.Stripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string);

            const { error } = await stripe.confirmCardPayment(
              paymentIntent.client_secret as string,
            );

            if (error) {
              setShipmentModalLoadingType(ShipmentCreationLoadingType.ThreeDSecureError);
              return;
            }
          }
        }

        if (paymentTerms === UserPaymentTerms.PREPAID) {
          setTimeout(() => {
            setShipmentModalLoadingType(ShipmentCreationLoadingType.ShipmentCreation);
          }, 5000);
        }

        createShipment({
          formData: parentFormikContext.values,
          customerId: user?.customerId as string,
          paymentIntent,
          setShipmentLoadingState: setShipmentModalLoading,
          setShipmentLoadingType: setShipmentModalLoadingType,
          stripePaymentType: stripePaymentMethodType,
          paymentTerms,
          isNetPayment: Object.keys(UserPaymentTerms).includes(values['paymentMethod']),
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
    },
    [
      parentFormikContext.values,
      stripePaymentMethods,
      stripeCustomerId,
      user,
      createPaymentIntent,
      createShipment,
      setShipmentModalLoading,
      setShipmentModalLoadingType,
      setPaymentDisclaimerModalState,
      acceptDisclaimerRef,
      paymentTerms,
    ],
  );

  return (
    <div>
      <Formik
        initialValues={{
          error: '',
          paymentMethod: '',
          lastAddedPaymentMethod: '',
        }}
        onSubmit={submitForm}
      >
        {({ isSubmitting, errors, submitForm, setFieldValue, values }) => {
          const paymentMethods = [...stripePaymentMethods];

          useMemo(() => {
            const defaultPaymentMethodItem = paymentMethods?.find((paymentMethod) => {
              return paymentMethod.pmId === defaultPaymentMethod;
            });
            if (paymentTerms !== UserPaymentTerms.PREPAID) {
              setFieldValue('paymentMethod', paymentTerms);
              return;
            }
            if (defaultPaymentMethodItem && !values['lastAddedPaymentMethod']) {
              setFieldValue('paymentMethod', defaultPaymentMethodItem.pmId);
            }
            if (values['lastAddedPaymentMethod']) {
              setFieldValue('paymentMethod', values['lastAddedPaymentMethod']);
            }
          }, [defaultPaymentMethod, paymentTerms]);

          return (
            <>
              <QuotesBlockSlot>
                <QuotesBlockHeader className="flex justify-between items-center">
                  <h2 className="text-lg text-gray-900 font-semibold">
                    {paymentTerms === UserPaymentTerms.PREPAID ? 'Payment method' : 'Payment Terms'}
                  </h2>
                </QuotesBlockHeader>
                <QuotesBlockMain className="w-full sm:flex-col">
                  {isLoading && (
                    <PaymentsListSkeleton
                      items={Array.from(Array(3).keys())}
                      user={null}
                      className="sm:grid-cols-1"
                    />
                  )}

                  {!isLoading && paymentTerms === UserPaymentTerms.PREPAID && (
                    <SelectPaymentMethod
                      paymentMethods={paymentMethods || []}
                      defaultPaymentMethod={defaultPaymentMethod || ''}
                    />
                  )}
                  {paymentTerms && paymentTerms !== UserPaymentTerms.PREPAID && (
                    <RadioBoxSecondary name="paymentMethod" value={paymentTerms} disabled>
                      <div className={'flex gap-3 items-center text-base font-medium h-auto'}>
                        <CalendarClock className="w-5 h-5" />
                        {paymentTerms.split('_').join(' ')}
                      </div>
                    </RadioBoxSecondary>
                  )}

                  {!isLoading &&
                    !paymentMethods?.length &&
                    paymentTerms === UserPaymentTerms.PREPAID && (
                      <PaymentsListEmptyState
                        setAddModalState={() => setAddModalState(true)}
                        user={user}
                        showBorder={false}
                        paymentTerms={paymentTerms}
                      />
                    )}
                  {!isLoading &&
                    !!paymentMethods.length &&
                    paymentTerms === UserPaymentTerms.PREPAID && (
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
                <Alert
                  variant="error"
                  title={''}
                  text={errors['error'] as string}
                  className="mb-4"
                />
              )}

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="tertiary"
                  className="flex gap-2 w-[200px]"
                  disabled={
                    isSubmitting ||
                    (paymentTerms === UserPaymentTerms.PREPAID && !values['paymentMethod'])
                  }
                  isLoading={isSubmitting}
                  onClick={submitForm}
                >
                  Next <ArrowNarrowRight className="w-5 h-5 text-white" />
                </Button>
              </div>
              {!isLoading && paymentTerms === UserPaymentTerms.PREPAID && (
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
                shipmentAmount={parentFormikContext.values['carrierItem'].priceTotal}
                modalState={disclaimerModalState}
                laterChargeDisclaimerTerms={
                  paymentTerms === UserPaymentTerms.PREPAID ? null : paymentTerms
                }
                onCloseModal={() => setPaymentDisclaimerModalState(false)}
                onAccept={async (disclaimerId) => {
                  await setParentFormikValue('disclaimerId', disclaimerId);
                  await new Promise((resolve) => setTimeout(resolve, 100));
                  acceptDisclaimerRef.current = true;
                  submitForm();
                  setPaymentDisclaimerModalState(false);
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
