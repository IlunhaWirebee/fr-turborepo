import { useMemo } from 'react';
import { Amount } from '@/components/Shared/Amount';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';

export const OverpaidAmount = ({
  paidAmount,
  totalAmount,
}: {
  paidAmount: number;
  totalAmount: number;
}) => {
  const { user } = useRecoilValue(userState);

  const overpaidAmount = useMemo(() => {
    const shipmentTotal = totalAmount || 0;
    if (shipmentTotal >= paidAmount) {
      return 0;
    }
    return roundToTwoDigitsAfterComma(paidAmount - shipmentTotal);
  }, [paidAmount, totalAmount]);

  if (!totalAmount || !overpaidAmount || (!user?.isGodUser && user?.isGodUser !== 'true')) {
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
        </div>
      </div>
    </div>
  );
};
