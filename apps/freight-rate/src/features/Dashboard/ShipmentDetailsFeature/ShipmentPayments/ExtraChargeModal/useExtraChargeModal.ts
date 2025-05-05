import { useRefreshPaymentMethods } from '@/hooks/usePayments';
import { removeQueryParametersWithoutScroll } from '@/lib/helpers';
import { useCallback, useState } from 'react';
import { useRouter } from 'next/router';

export const choosePaymentMethod = 'choosePaymentMethod';
export const addNewPaymentMethod = 'addNewPaymentMethod';

export const useExtraChargeModal = ({ setIsTransactionProcessing, setModalState }) => {
  const router = useRouter();

  const [modalTab, setModalTab] = useState(choosePaymentMethod);
  const [lastAddedPM, setLastAddedPM] = useState('');

  const { refreshPaymentMethods } = useRefreshPaymentMethods();

  const closeModal = useCallback(() => {
    removeQueryParametersWithoutScroll(router, ['extraCharge', 'type']);
    setModalState(false);
  }, [setModalState, removeQueryParametersWithoutScroll]);

  const mainModalOnClose = useCallback(() => {
    setIsTransactionProcessing(false);
    refreshPaymentMethods();
    setModalTab(choosePaymentMethod);
    setModalState(false);
    removeQueryParametersWithoutScroll(router, ['extraCharge', 'type']);
  }, [
    setModalTab,
    setModalState,
    removeQueryParametersWithoutScroll,
    refreshPaymentMethods,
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
