import { Modal } from '@/components/Shared/Modal';
import { useExtraChargePayment, usePayments } from '@/hooks/usePayments';
import { getStripePaymentMethodType, onKeyDownInsideForm } from '@/lib/helpers';
import { Form, Formik } from 'formik';
import { CreditCard } from '@/components/Shared/Icons';
import { memo, useMemo } from 'react';
import * as Yup from 'yup';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Button } from '@/components/Shared/Button';
import { SelectPaymentMethod } from '@/components/Dashboard/Payments/SelectPaymentMethod';
import { userState } from '@/states/user';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { PaymentsListEmptyState } from '@/components/Dashboard/Payments/PaymentsListEmptyState';
import { PaymentsListSkeleton } from '@/components/Dashboard/Payments/PaymentsListSkeleton';
import { cn } from '@/lib/utils';
import useSWR from 'swr';
import { Paragraph } from '@/components/Typography/Paragraph';
import { AxiosError } from 'axios';
import { fetcher } from '@/lib/fetcher';
import { Amount } from '@/components/Shared/Amount';
import { Alert } from '@/components/Shared/Alert';
import { logErrorToMyService, logWarningToMyService } from '@/lib/services/logsFrontProvider';
import { AddStripePaymentMethodForm } from '@/components/Dashboard/Payments/AddStripeCardForm';
import { StripePaymentIntentStatuses, StripePaymentTypes } from '@/@types/Payments';
import {
  addNewPaymentMethod,
  choosePaymentMethod,
  useExtraChargeModal,
} from '@/features/Dashboard/ShipmentDetailsFeature/ShipmentPayments/ExtraChargeModal/useExtraChargeModal';
import { payAdditionalChargeButtonState } from '@/states/shipment';

export const ExtraChargeModal = ({
  modalState,
  setModalState,
  amount,
  shipmentId,
  paidAmount,
  taiShipmentStatus,
  allChargesAmount,
  shipmentCustomerId,
  disclaimerId,
}) => {
  const { getAllCustomerPaymentMethods } = usePayments();
  const { stripePaymentMethods, stripeCustomerId, isLoading, defaultPaymentMethod } =
    getAllCustomerPaymentMethods(shipmentCustomerId);
  const paymentMethods = [...stripePaymentMethods];
  const {
    mainModalOnClose,
    closeModal,
    lastAddedPM,
    setLastAddedPM,
    modalTab,
    setModalTab,
    router,
  } = useExtraChargeModal({ setModalState });

  return (
    <>
      <Modal
        modalState={modalState}
        onCloseModal={mainModalOnClose}
        className={cn(
          'p-6 pb-0 items-start max-w-[740px] w-[90vw] min-w-[330px] h-[90vh] max-h-[95vh] md:h-auto overflow-y-auto min-h-[302px] transition-all',
          modalTab === addNewPaymentMethod && 'min-h-[25.5rem]',
        )}
      >
        {modalTab === choosePaymentMethod ? (
          <SelectExistingPaymentMethod
            closeModal={closeModal}
            amount={amount}
            extraChargeId={router.query?.extraCharge}
            extraChargeType={router.query?.type}
            shipmentId={shipmentId}
            shipmentCustomerId={shipmentCustomerId}
            paidAmount={paidAmount}
            taiShipmentStatus={taiShipmentStatus}
            lastAddedPaymentMethod={lastAddedPM}
            allChargesAmount={allChargesAmount}
            defaultPaymentMethod={defaultPaymentMethod}
            paymentMethods={paymentMethods}
            stripeCustomerId={stripeCustomerId}
            disclaimerId={disclaimerId}
          >
            <SelectPaymentMethodBody
              isLoading={isLoading}
              paymentMethods={paymentMethods}
              extraChargeId={router.query?.extraCharge}
              setModalTab={setModalTab}
              defaultPaymentMethod={defaultPaymentMethod}
            />
          </SelectExistingPaymentMethod>
        ) : (
          <>
            {!isLoading && (
              <AddPaymentMethodFormWrapper
                stripeCustomerId={stripeCustomerId as string}
                customerHavePaymentMethods={!!paymentMethods?.length}
                setModalTab={setModalTab}
                setLastAddedPM={setLastAddedPM}
                shipmentCustomerId={shipmentCustomerId}
              />
            )}
          </>
        )}
      </Modal>
    </>
  );
};

const AddPaymentMethodFormWrapper = ({
  stripeCustomerId,
  customerHavePaymentMethods,
  setModalTab,
  setLastAddedPM,
  shipmentCustomerId,
}) => {
  const { data, isLoading } = useSWR(
    `/api/v2/get/payments/stripe/createSetupIntent${
      stripeCustomerId ? `?stripeCustomerId=${stripeCustomerId}` : ''
    }`,
    fetcher,
  );

  return (
    <>
      {!isLoading && data?.clientSecret && (
        <>
          <AddStripePaymentMethodForm
            clientSecret={data.clientSecret}
            stripeCustomerId={stripeCustomerId as string}
            customerHavePaymentMethods={customerHavePaymentMethods}
            onClose={() => {
              setModalTab(choosePaymentMethod);
            }}
            setPaymentMethod={(id) => {
              setLastAddedPM(id);
            }}
            shipmentCustomerId={shipmentCustomerId}
          />
        </>
      )}
    </>
  );
};

const SelectExistingPaymentMethod = ({
  closeModal,
  amount,
  extraChargeId,
  extraChargeType,
  shipmentId,
  shipmentCustomerId,
  paidAmount,
  taiShipmentStatus,
  lastAddedPaymentMethod,
  allChargesAmount,
  stripeCustomerId,
  paymentMethods,
  defaultPaymentMethod,
  disclaimerId,
  children,
}) => {
  const { extraChargePaid } = useExtraChargePayment();
  const { createPaymentIntent } = usePayments();
  const setButtonState = useSetRecoilState(payAdditionalChargeButtonState);

  const isFirstShipmentPayment = paidAmount === 0;

  const amountToPay = isFirstShipmentPayment ? allChargesAmount : amount;

  return (
    <Formik
      initialValues={{ paymentMethod: lastAddedPaymentMethod, errors: '' }}
      validationSchema={Yup.object({
        paymentMethod: Yup.string().required('Required'),
      })}
      onSubmit={async (values, { setFieldError }) => {
        if (!values['paymentMethod']) {
          setFieldError('error', 'Please select a payment method');
          return;
        }
        try {
          if (!window.Stripe) {
            return;
          }
          setButtonState({ isLoading: true });

          const stripePaymentMethodType = getStripePaymentMethodType(
            values['paymentMethod'],
            paymentMethods,
          );

          const currentPaidAmount = isFirstShipmentPayment
            ? allChargesAmount
            : Math.round((paidAmount + amount) * 100) / 100;

          const createPIBody = {
            paymentMethodId: values['paymentMethod'],
            total: amountToPay,
            stripeCustomerId: stripeCustomerId || '',
            shipmentId: shipmentId,
          };

          const { paymentIntent } = await createPaymentIntent(createPIBody);

          if (
            stripePaymentMethodType === StripePaymentTypes.CARD &&
            paymentIntent?.status !== StripePaymentIntentStatuses.SUCCEEDED
          ) {
            const stripe = window.Stripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string);
            const { error } = await stripe.confirmCardPayment(paymentIntent.client_secret);

            if (error) {
              logWarningToMyService('Stripe Confirm Card Payment warning', error);
              setFieldError('error', error.message);
              return;
            }
          }

          const extraChargePaidWithStripeBody = {
            extraChargeId,
            extraChargeType,
            shipmentId,
            paidAmount: currentPaidAmount,
            paymentIntent,
            taiShipmentStatus,
            isFirstShipmentPayment,
            shipmentCustomerId,
            disclaimerId,
          };

          await extraChargePaid(extraChargePaidWithStripeBody);
          closeModal();
        } catch (error: AxiosError | any) {
          logErrorToMyService('Error from Extra Charge Modal', { error: JSON.stringify(error) });
          setButtonState({ isLoading: false });

          if (error?.response?.data.error === 'StripeCardError') {
            setFieldError(
              'error',
              'Unfortunately, we were unable to process your payment. Please try another payment method.',
            );
            return;
          }

          const errorMessage = error?.response?.data?.error || 'Something went wrong';
          setFieldError('error', errorMessage);
        }
      }}
    >
      {({ setFieldValue, errors, isSubmitting }) => {
        useMemo(() => {
          const defaultPaymentMethodItem = paymentMethods?.find((paymentMethod) => {
            return paymentMethod.pmId === defaultPaymentMethod;
          });
          if (defaultPaymentMethodItem && !lastAddedPaymentMethod) {
            setFieldValue('paymentMethod', defaultPaymentMethodItem.pmId);
          }
          if (lastAddedPaymentMethod) {
            setFieldValue('paymentMethod', lastAddedPaymentMethod);
          }
        }, [paymentMethods]);

        return (
          <>
            <Form className="w-full h-full sm:h-auto" onKeyDown={onKeyDownInsideForm}>
              <div className="flex gap-4 pb-6">
                <div className="w-12 h-12 p-3 bg-white rounded-[10px] shadow border border-gray-200 justify-center items-center flex">
                  <CreditCard className="w-6 h-6 text-gray-700" />
                </div>
                <div className="flex items-center">
                  <HeadingH4>Select payment method</HeadingH4>
                </div>
              </div>
              <div className="mb-4 flex gap-2">
                <Paragraph className="text-left font-medium text-gray-900">
                  {paidAmount === 0 ? 'Unpaid total:' : 'Additional Charge:'}
                </Paragraph>
                <Amount
                  amount={isFirstShipmentPayment ? allChargesAmount : amount}
                  paddingAfterSuffix
                  bodyClassName="font-medium text-gray-900"
                  coinsClassName="tabular-nums tracking-tight font-medium text-gray-900"
                />
              </div>
              {children}
              {errors['error'] && (
                <Alert variant="error" title={''} text={errors['error']} className="my-4" />
              )}

              <div className="w-full mt-8 flex justify-between gap-3 pb-6">
                <Button
                  variant={'tertiary-gray'}
                  className="w-full"
                  type="button"
                  onClick={closeModal}
                >
                  Cancel
                </Button>
                <Button
                  variant={'tertiary'}
                  className={cn('w-full', !extraChargeId && 'pointer-events-none')}
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={isSubmitting}
                >
                  Pay
                </Button>
              </div>
            </Form>
          </>
        );
      }}
    </Formik>
  );
};

const SelectPaymentMethodBody = memo(
  ({
    isLoading,
    paymentMethods,
    extraChargeId,
    setModalTab,
    defaultPaymentMethod,
  }: {
    isLoading: boolean;
    paymentMethods: any[];
    extraChargeId: string | string[] | undefined;
    setModalTab: (tab: string) => void;
    defaultPaymentMethod: string | undefined;
  }) => {
    const { user } = useRecoilValue(userState);
    return (
      <>
        {isLoading && (
          <PaymentsListSkeleton
            items={Array.from(Array(3).keys())}
            user={null}
            className="sm:grid-cols-1"
          />
        )}
        {!isLoading && !paymentMethods?.length && extraChargeId && (
          <PaymentsListEmptyState
            setAddModalState={() => setModalTab(addNewPaymentMethod)}
            user={user}
            showBorder={false}
          />
        )}

        {!isLoading && (
          <SelectPaymentMethod
            paymentMethods={paymentMethods || []}
            defaultPaymentMethod={defaultPaymentMethod || ''}
          />
        )}
        {user?.isAdminUser === 'true' && !isLoading && !!paymentMethods.length && (
          <div className="flex">
            <Button
              variant="link-secondary"
              onClick={() => setModalTab(addNewPaymentMethod)}
              className="mt-4 h-auto w-auto p-0"
            >
              Add new payment method
            </Button>
          </div>
        )}
      </>
    );
  },
);
