import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export const useAdditionalCharge = (extraCharges) => {
  const router = useRouter();

  const [extraChargeModal, setExtraChargeModalState] = useState(false);
  const [allChargesAmount, setAllChargesAmount] = useState(0);
  const [disclaimerId, setDisclaimerId] = useState(null);

  useEffect(() => {
    const extraChargesArray: any[] = extraCharges;
    const pendingChargeAmount = extraChargesArray.reduce((sum, item) => {
      if (item.status === 'Pending') {
        return sum + item.additionalCharge;
      }
      return sum;
    }, 0);
    const sum = roundToTwoDigitsAfterComma(pendingChargeAmount);

    setAllChargesAmount(sum);

    const isTherePendingCharge = extraChargesArray.find(
      (item) =>
        item.status === 'Pending' && item.id === parseInt(router.query?.extraCharge as string),
    );

    if (router.query?.extraCharge && sum > 0 && isTherePendingCharge) {
      setExtraChargeModalState(true);
    }
  }, [router.isReady, router.query]);
  return {
    extraChargeModal,
    setExtraChargeModalState,
    allChargesAmount,
    disclaimerId,
    setDisclaimerId,
  };
};
