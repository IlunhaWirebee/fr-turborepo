import { Modal } from '@/components/Shared/Modal';
import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';
import { useRecoilState } from 'recoil';
import { addDwollaFoundingSourceFormStep } from '@/states/payment';
import { useAddDwollaFS } from '@/hooks/usePayments';
import { AddStripePaymentMethodForm } from '@/components/Dashboard/Payments/AddStripeCardForm';

export const AddPaymentMethodModal = ({
  addModalState,
  setAddModalState,
  customerHavePaymentMethods,
  stripeCustomerId,
  setPaymentMethod,
}: {
  addModalState: boolean;
  setAddModalState: (state: boolean) => void;
  customerHavePaymentMethods: boolean;
  stripeCustomerId: string | undefined;
  setPaymentMethod?: (paymentMethod: string) => void;
}) => {
  const { data } = useSWR(
    `/api/v2/get/payments/stripe/createSetupIntent${
      stripeCustomerId ? `?stripeCustomerId=${stripeCustomerId}` : ''
    }`,
    fetcher,
    { revalidateOnFocus: false },
  );
  const [dwollaFoundingSourceFormStep, setDwollaFoundingSourceFormStep] = useRecoilState(
    addDwollaFoundingSourceFormStep,
  );
  const { refreshPaymentMethods } = useAddDwollaFS();

  const onCloseModal = () => {
    if (dwollaFoundingSourceFormStep === 1) {
      setAddModalState(false);
      return;
    }
    setDwollaFoundingSourceFormStep(1);
    setAddModalState(false);
    refreshPaymentMethods();
  };

  return (
    <>
      {data?.clientSecret && (
        <Modal
          modalState={addModalState}
          onCloseModal={onCloseModal}
          className="p-6 pb-0 items-start  max-w-[720px] w-[90vw] no-scrollbar  min-w-[330px] h-[90vh] sm:h-auto max-h-[95vh] overflow-y-auto"
          onCloseByClickOnBackdrop={false}
        >
          <AddPaymentMethodModalMain
            clientSecret={data.clientSecret}
            setAddModalState={setAddModalState}
            customerHavePaymentMethods={customerHavePaymentMethods}
            stripeCustomerId={stripeCustomerId}
            setPaymentMethod={setPaymentMethod}
          />
        </Modal>
      )}
    </>
  );
};
export const AddPaymentMethodModalMain = ({
  clientSecret,
  setAddModalState,
  customerHavePaymentMethods,
  stripeCustomerId,
  setPaymentMethod,
}) => {
  return (
    <AddStripePaymentMethodForm
      clientSecret={clientSecret}
      onClose={() => setAddModalState(false)}
      stripeCustomerId={stripeCustomerId}
      customerHavePaymentMethods={customerHavePaymentMethods}
      setPaymentMethod={setPaymentMethod}
    />
  );
};
