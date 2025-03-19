import { ShipmentExtraCharge } from '@/@types/Shipments';
import { Amount } from '@/components/Shared/Amount';

export const UnpaidAdditionalCharges = ({
  extraCharges,
}: {
  extraCharges: ShipmentExtraCharge[];
}) => {
  const pendingCharges = extraCharges.filter((item) => item.status === 'Pending');
  const afterFirstPaymentCharges = pendingCharges.filter((item) => !item.createdBeforeMainPayment);
  const beforeFirstPaymentCharges = pendingCharges.filter((item) => item.createdBeforeMainPayment);
  const beforeFirstPaymentChargesSum = beforeFirstPaymentCharges.length
    ? beforeFirstPaymentCharges.reduce((sum, item) => sum + item.additionalCharge, 0)
    : 0;
  const afterFirstPaymentChargesSum = afterFirstPaymentCharges.length
    ? afterFirstPaymentCharges.reduce((sum, item) => sum + item.additionalCharge, 0)
    : 0;
  return (
    <>
      {!!beforeFirstPaymentChargesSum && (
        <div className="flex justify-between items-center mt-2.5">
          <span className="text-sm font-medium text-gray-900">Unpaid:</span>
          <span className="text-xl text-error-600 font-bold">
            <Amount
              amount={beforeFirstPaymentChargesSum}
              paddingAfterSuffix
              coinsClassName="tabular-nums tracking-tight"
            />
          </span>
        </div>
      )}
      {!!afterFirstPaymentCharges && !!afterFirstPaymentChargesSum && (
        <div className="flex justify-between items-center mt-2.5">
          <span className="text-sm font-medium text-gray-900">Unpaid:</span>
          <span className="text-xl text-error-600 font-bold">
            <Amount
              amount={afterFirstPaymentChargesSum}
              paddingAfterSuffix
              coinsClassName="tabular-nums tracking-tight"
            />
          </span>
        </div>
      )}
    </>
  );
};
