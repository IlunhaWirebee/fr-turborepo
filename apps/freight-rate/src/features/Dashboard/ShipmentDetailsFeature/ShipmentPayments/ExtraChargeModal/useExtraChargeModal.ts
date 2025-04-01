import { useAddDwollaFS } from '@/hooks/usePayments';
import { removeQueryParametersWithoutScroll } from '@/lib/helpers';
import { useCallback, useState } from 'react';
import { useRecoilState } from 'recoil';
import { useRouter } from 'next/router';
import { addDwollaFoundingSourceFormStep } from '@/states/payment';

export const choosePaymentMethod = 'choosePaymentMethod';
export const addNewPaymentMethod = 'addNewPaymentMethod';

export const useExtraChargeModal = ({ setIsTransactionProcessing, setModalState }) => {
  const router = useRouter();

  const [modalTab, setModalTab] = useState(choosePaymentMethod);
  const [lastAddedPM, setLastAddedPM] = useState('');

  const [dwollaFoundingSourceFormStep, setDwollaFoundingSourceFormStep] = useRecoilState(
    addDwollaFoundingSourceFormStep,
  );
  const { refreshPaymentMethods } = useAddDwollaFS();

  const closeModal = useCallback(() => {
    removeQueryParametersWithoutScroll(router, ['extraCharge', 'type']);
    setModalState(false);
  }, [setModalState, removeQueryParametersWithoutScroll]);

  const mainModalOnClose = useCallback(() => {
    setIsTransactionProcessing(false);
    if (dwollaFoundingSourceFormStep === 1) {
      setModalTab(choosePaymentMethod);
      setModalState(false);
      removeQueryParametersWithoutScroll(router, ['extraCharge', 'type']);
      return;
    }
    refreshPaymentMethods();
    setDwollaFoundingSourceFormStep(1);
    setModalTab(choosePaymentMethod);
    setModalState(false);
    removeQueryParametersWithoutScroll(router, ['extraCharge', 'type']);
  }, [
    setModalTab,
    setModalState,
    removeQueryParametersWithoutScroll,
    refreshPaymentMethods,
    setDwollaFoundingSourceFormStep,
    setIsTransactionProcessing,
  ]);

  return {
    mainModalOnClose,
    closeModal,
    lastAddedPM,
    setLastAddedPM,
    modalTab,
    setModalTab,
    router,
  };
};
