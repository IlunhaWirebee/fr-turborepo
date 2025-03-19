import { CreditCard } from '@/components/Shared/Icons';
import { loadStripe } from '@stripe/stripe-js';
import {
  AddressElement,
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { useCallback, useEffect, useState } from 'react';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Button } from '@/components/Shared/Button';
import { createStripeCustomerInFR, useMakePaymentMethodAsPrimary } from '@/hooks/usePayments';
import { mutate, useSWRConfig } from 'swr';
import { Alert } from '@/components/Shared/Alert';
import { userState } from '@/states/user';
import { useRecoilValue } from 'recoil';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

export const AddStripePaymentMethodForm = ({
  clientSecret,
  stripeCustomerId,
  customerHavePaymentMethods,
  onClose,
  setPaymentMethod,
  shipmentCustomerId,
}: {
  clientSecret: string;
  stripeCustomerId: string | undefined;
  customerHavePaymentMethods: boolean;
  onClose?: () => void;
  setPaymentMethod?: (paymentMethod: string) => void;
  shipmentCustomerId?: string;
}) => {
  const options: any = {
    clientSecret: clientSecret,

    appearance: {
      theme: 'stripe',
      rules: {
        '.Label': {
          color: '#344054',
          fontWeight: '500',
          fontSize: '14px',
          lineHeight: '20px',
          marginBottom: '6px',
        },
        '.Input:focus': {
          boxShadow:
            '0px 1px 1px rgba(0, 0, 0, 0.01), 0px 3px 5px rgba(0, 0, 0, 0.01), 0 0 0 3.5px hsla(220, 43%, 11%, 9%), 0 1px 1px 0 rgba(0, 0, 0, 0.02)',
          borderColor: 'rgb(102 112 133)',
        },
      },

      variables: {
        colorPrimary: 'rgb(16, 24, 40)',
        colorBackground: '#ffffff',
        colorText: 'rgb(16, 24, 40)',
        colorTextPlaceholder: '#667085',
        colorDanger: '#df1b41',
        fontFamily: 'Inter, sans-serif',
        spacingUnit: '3.5px',
        borderRadius: '8px',
      },
    },
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <SetupForm
        onClose={onClose}
        stripeCustomerId={stripeCustomerId}
        customerHavePaymentMethods={customerHavePaymentMethods}
        setPaymentMethod={setPaymentMethod}
        shipmentCustomerId={shipmentCustomerId}
      />
    </Elements>
  );
};

const SetupForm = ({
  onClose,
  stripeCustomerId,
  customerHavePaymentMethods,
  setPaymentMethod,
  shipmentCustomerId,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { cache } = useSWRConfig();

  const [errorMessage, setErrorMessage] = useState<any>(null);
  const [addressValues, setAddressValues] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isPaymentElementLoading, setIsPaymentElementLoading] = useState(true);
  const [isAddressElementLoading, setIsAddressElementLoading] = useState(true);
  const [isAddressElementEnabled, setIsAddressElementEnabled] = useState(true);

  const { makePaymentMethodAsPrimary } = useMakePaymentMethodAsPrimary();
  const { user } = useRecoilValue(userState);

  const handleSubmit = useCallback(
    async (event) => {
      setIsLoading(true);
      // We don't want to let default form submission happen here,
      // which would refresh the page.
      event.preventDefault();
      setErrorMessage(null);

      if (!stripe || !elements) {
        // Stripe.js hasn't yet loaded.
        // Make sure to disable form submission until Stripe.js has loaded.
        return null;
      }

      const { error, setupIntent } = await stripe.confirmSetup({
        //`Elements` instance that was used to create the Payment Element
        elements,
        confirmParams: {
          return_url: 'https://example.com/account/payments/setup-complete',
        },
        redirect: 'if_required',
      });

      if (error) {
        setErrorMessage(error?.message);
        setIsLoading(false);
        return;
      }

      setPaymentMethod?.(setupIntent.payment_method as string);

      if (!stripeCustomerId) {
        let body = {
          customerId: shipmentCustomerId,
          payment_method: setupIntent.payment_method,
          invoice_settings: {
            default_payment_method: setupIntent.payment_method,
          },
        };
        if (isAddressElementEnabled) {
          body = { ...addressValues, ...body };
        }

        const response = await createStripeCustomerInFR(body);
        await makePaymentMethodAsPrimary(setupIntent.payment_method as string);

        cache.delete(
          `/api/v2/get/payments/stripe/createSetupIntent?stripeCustomerId=${response.stripeCustomerId}`,
        );
        mutate(
          `/api/v2/get/payments/stripe/createSetupIntent?stripeCustomerId=${response.stripeCustomerId}`,
        );
      }
      if (stripeCustomerId && !customerHavePaymentMethods) {
        await makePaymentMethodAsPrimary(setupIntent.payment_method as string);
      }
      cache.delete('/api/v2/get/payments/getAllCustomerPaymentMethods');
      mutate('/api/v2/get/payments/getAllCustomerPaymentMethods');
      if (shipmentCustomerId) {
        cache.delete(
          `/api/v2/get/payments/getAllCustomerPaymentMethods?customerId=${shipmentCustomerId}`,
        );
        mutate(
          `/api/v2/get/payments/getAllCustomerPaymentMethods?customerId=${shipmentCustomerId}`,
        );
      }

      if (stripeCustomerId) {
        cache.delete(
          `/api/v2/get/payments/stripe/createSetupIntent?stripeCustomerId=${stripeCustomerId}`,
        );
        mutate(
          `/api/v2/get/payments/stripe/createSetupIntent?stripeCustomerId=${stripeCustomerId}`,
        );
      }

      onClose();
      setIsLoading(false);
    },
    [
      stripe,
      elements,
      addressValues,
      stripeCustomerId,
      customerHavePaymentMethods,
      user,
      isAddressElementEnabled,
    ],
  );

  useEffect(() => {
    if (stripe && elements) {
      const paymentElement = elements?.getElement('payment');
      if (!paymentElement) {
        return;
      }
      paymentElement.on('change', function (event) {
        if (event.elementType === 'payment' && event.value.type === 'us_bank_account') {
          setIsAddressElementEnabled(false);
          return;
        }
        setIsAddressElementEnabled(true);
      });
    }
  }, [stripe, setIsAddressElementEnabled, elements]);

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full h-full sm:h-auto min-h-[504px] flex flex-col justify-between"
      autoComplete="off"
    >
      <div className="flex gap-4 pb-6">
        <div className="w-12 h-12 p-3 bg-white rounded-[10px] shadow border border-gray-200 justify-center items-center flex">
          <CreditCard className="w-6 h-6 text-gray-700" />
        </div>
        <div className="flex items-center">
          <HeadingH4>Add new payment method</HeadingH4>
        </div>
      </div>
      <div className="relative">
        <div className={isPaymentElementLoading && isAddressElementLoading ? 'hidden' : 'block'}>
          <PaymentElement
            className="mb-4"
            onReady={() =>
              setTimeout(() => {
                setIsPaymentElementLoading(false);
              }, 2100)
            }
          ></PaymentElement>
          {isAddressElementEnabled && (
            <AddressElement
              onReady={() =>
                setTimeout(() => {
                  setIsAddressElementLoading(false);
                }, 2100)
              }
              options={{
                mode: 'billing',
                allowedCountries: ['US', 'CA'],
                fields: {
                  phone: 'always',
                },
                validation: {
                  phone: {
                    required: 'never',
                  },
                },
                autocomplete: {
                  mode: 'automatic',
                },
                defaultValues: {
                  address: {
                    country: 'US',
                  },
                },
              }}
              onChange={(event) => {
                setAddressValues(event.value);
              }}
            />
          )}
        </div>
        {isPaymentElementLoading && isAddressElementLoading && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 grid-cols-2">
              <div>
                <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 mb-2 w-14"></div>
                <div className="animate-pulse bg-gray-100 rounded-[10px] h-10"></div>
              </div>
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 mb-2 w-14"></div>
                  <div className="animate-pulse bg-gray-100 rounded-[10px] h-10"></div>
                </div>
                <div>
                  <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 mb-2 w-14"></div>
                  <div className="animate-pulse bg-gray-100 rounded-[10px] h-10"></div>
                </div>
              </div>
            </div>
            <div>
              <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 mb-2 w-full"></div>
              <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 w-20"></div>
            </div>

            <div>
              <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 mb-2 w-14"></div>
              <div className="animate-pulse bg-gray-100 rounded-[10px] h-10"></div>
            </div>
            <div>
              <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 mb-2 w-14"></div>
              <div className="animate-pulse bg-gray-100 rounded-[10px] h-10"></div>
            </div>
            <div>
              <div className="animate-pulse bg-gray-100 rounded-[6px] h-4 mb-2 w-14"></div>
              <div className="animate-pulse bg-gray-100 rounded-[10px] h-10"></div>
            </div>
          </div>
        )}

        {errorMessage && (
          <Alert variant="error" title={''} text={errorMessage} className="mb-0 mt-4" />
        )}
      </div>

      <div className="w-full mt-8 flex justify-between gap-3 pb-6">
        <Button
          variant={'tertiary-gray'}
          className="w-full"
          type="button"
          onClick={() => {
            onClose();
          }}
        >
          Cancel
        </Button>
        <Button
          variant={'tertiary'}
          className="w-full"
          type="submit"
          isLoading={isLoading}
          disabled={!stripe || isLoading}
        >
          Save
        </Button>
      </div>
    </form>
  );
};
