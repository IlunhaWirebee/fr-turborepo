import { ShipmentDetails } from '@/@types/Shipments';
import { useCallback, useMemo, useState } from 'react';
import { Amount } from '@/components/Shared/Amount';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { Button } from '@/components/Shared/Button';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { userState } from '@/states/user';
import { ApiService } from '@/lib/services';
import { alertState } from '@/states';
import { ShipmentTransaction } from '@/server/db/schema';

export const OverpaidAmount = ({
  paidAmount,
  shipmentDetails,
  shipmentTransactions,
  mutateShipmentPayments,
}: {
  paidAmount: number;
  shipmentDetails: ShipmentDetails;
  shipmentTransactions: ShipmentTransaction[];
  mutateShipmentPayments: () => void;
}) => {
  const { user } = useRecoilValue(userState);
  const { isLoading, makeRefundForOverpaidAmount, isRefundAlreadyCreated } = useOverpaidAmount({
    mutateShipmentPayments,
  });

  const overpaidAmount = useMemo(() => {
    const shipmentTotal = shipmentDetails?.totalSell || 0;
    if (shipmentTotal >= paidAmount) {
      return 0;
    }
    return roundToTwoDigitsAfterComma(paidAmount - shipmentTotal);
  }, [paidAmount, shipmentDetails]);

  if (
    !shipmentDetails ||
    !overpaidAmount ||
    (!user?.isGodUser && user?.isGodUser !== 'true') ||
    isRefundAlreadyCreated
  ) {
    return null;
  }
  return (
    <div className="px-6">
      <div className="w-full flex justify-between">
        <span className="text-sm font-normal text-gray-900">Overpaid amount:</span>
        <div className="flex gap-5 items-center">
          <span className="text-xl text-orange-600 font-bold">
            <Amount
              amount={overpaidAmount}
              paddingAfterSuffix
              coinsClassName="tabular-nums tracking-tight"
            />
          </span>
          <Button
            variant="tertiary-gray"
            className="h-auto text-sm"
            size="sm"
            type="button"
            isLoading={isLoading}
            disabled={isLoading}
            onClick={() => {
              console.log('shipmentTransactions', shipmentTransactions);
              const lastTransaction = shipmentTransactions.toSorted((a, b) => {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
              })[0];
              console.log('lastTransaction', lastTransaction);
              makeRefundForOverpaidAmount(overpaidAmount, lastTransaction.transactionId);
            }}
          >
            <span className="text-sm">Make refund</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

const useOverpaidAmount = ({ mutateShipmentPayments }: { mutateShipmentPayments: () => void }) => {
  const [isLoading, setLoading] = useState(false);
  const [isRefundAlreadyCreated, setIsRefundAlreadyCreated] = useState(false);
  const setAlertState = useSetRecoilState(alertState);
  const makeRefundForOverpaidAmount = useCallback(
    async (amount: number, transactionId: string) => {
      setLoading(true);
      try {
        await ApiService.post('/api/v2/post/payments/stripe/createRefund', {
          amount,
          transactionId,
        });
        setAlertState({
          text: 'Refund was successfully created',
          show: true,
        });
        setIsRefundAlreadyCreated(true);
        scrollTo(0, 0);
        setTimeout(() => {
          mutateShipmentPayments();
        }, 3000);
      } catch (error) {
        console.error('Error making refund:', error);
      } finally {
        setLoading(false);
      }
    },
    [setAlertState, setIsRefundAlreadyCreated, setLoading],
  );
  return {
    isLoading,
    makeRefundForOverpaidAmount,
    isRefundAlreadyCreated,
  };
};
