import { ShipmentDetails, ShipmentPaymentDetails } from '@/@types/Shipments';
import { Button } from '@/components/Shared/Button';
import { useRouter } from 'next/router';
import { ArrowNarrowRight } from '@/components/Shared/Icons';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { ExtraChargeModal } from '../ExtraChargeModal';
import { useAdditionalCharge } from '@/hooks/useAdditionalCharge';
import { PaymentDisclaimerModal } from '@/features/GetAQuoteFeature/components/FourthTabStep/PaymentDisclaimerModal';
import { useCallback, useState } from 'react';
import { Alert } from '@/components/Shared/Alert';
import { useRecoilValue } from 'recoil';
import { payAdditionalChargeButtonState } from '@/states/shipment';
import { UserPaymentTerms } from '@/server/db/schema';

export const AdditionalCharges = ({
  shipmentDetails,
  paymentDetails,
  isFirstPayment,
}: {
  shipmentDetails: ShipmentDetails;
  paymentDetails: ShipmentPaymentDetails;
  isFirstPayment: boolean;
}) => {
  const inRoadStatuses = [
    shipmentStatuses.delivered,
    shipmentStatuses.outForDelivery,
    shipmentStatuses.inTransit,
  ];
  const router = useRouter();

  const {
    extraChargeModal,
    setExtraChargeModalState,
    allChargesAmount,
    disclaimerId,
    setDisclaimerId,
  } = useAdditionalCharge(paymentDetails.extraCharges);
  const [disclaimerModalState, setPaymentDisclaimerModalState] = useState(false);

  const pendingCharge = paymentDetails.extraCharges.find((item: any) => item.status === 'Pending');
  const pendingAmountToPay = pendingCharge?.additionalCharge || 0;

  const isAfterInvoice = shipmentDetails.shipmentsDocuments.find(
    (doc) => doc.attachmentType === 'Invoice',
  );

  const openAdditionalChargeModal = useCallback(() => {
    setPaymentDisclaimerModalState(false);
    setExtraChargeModalState(true);

    router.push(
      {
        pathname: router.asPath,
        query: { extraCharge: pendingCharge?.id, type: pendingCharge?.type },
      },
      undefined,
      { scroll: false },
    );
  }, [setExtraChargeModalState, shipmentDetails, pendingCharge, setPaymentDisclaimerModalState]);

  return (
    <>
      <div className="p-6 pt-0">
        <Alert
          variant="warning"
          iconClassName="text-warning-600 min-w-[20px]"
          headingClassName="text-warning-700 leading-[20px]"
          title={isFirstPayment ? 'Payment Required' : 'Additional charge for shipment'}
          text=""
        >
          <div className="text-warning-700 mt-1">
            <ul>
              <li className="relative pl-3 mb-1">
                <div className="w-[5px] h-[5px] rounded-full bg-warning-700 absolute top-[8px] left-0"></div>
                {isFirstPayment
                  ? "To complete your payment, please click on the following button 'Make Payment'"
                  : "To settle this charge, please click on the following button 'Pay additional charge'"}
              </li>
              {!isAfterInvoice && !inRoadStatuses.includes(shipmentDetails.taiStatus) && (
                <li className="relative pl-3 mb-1">
                  <div className="w-[5px] h-[5px] rounded-full bg-warning-700 absolute top-[8px] left-0"></div>
                  {isFirstPayment
                    ? 'If you have any issues with the payment, you may contact our support team for assistance.'
                    : 'If this charge is unsatisfactory, you may choose to cancel your shipment.'}
                </li>
              )}
            </ul>
            <PayAdditionalChargeButton
              isFirstPayment={isFirstPayment}
              setPaymentDisclaimerModalState={setPaymentDisclaimerModalState}
              openAdditionalChargeModal={openAdditionalChargeModal}
              shipmentPaymentTerms={shipmentDetails.shipmentPaymentTerms}
            />
          </div>
        </Alert>
      </div>

      <ExtraChargeModal
        setModalState={setExtraChargeModalState}
        modalState={extraChargeModal}
        amount={pendingAmountToPay}
        shipmentId={shipmentDetails.shipmentId}
        paidAmount={paymentDetails?.paidAmount}
        taiShipmentStatus={shipmentDetails.taiStatus}
        allChargesAmount={allChargesAmount}
        shipmentCustomerId={shipmentDetails.companyId}
        disclaimerId={disclaimerId}
      />
      <PaymentDisclaimerModal
        shipmentId={shipmentDetails.shipmentId}
        shipmentAmount={pendingAmountToPay}
        modalState={disclaimerModalState}
        onCloseModal={() => {
          setPaymentDisclaimerModalState(false);
        }}
        onAccept={(disclaimerId) => {
          setDisclaimerId(disclaimerId);
          openAdditionalChargeModal();
        }}
      />
    </>
  );
};

const PayAdditionalChargeButton = ({
  isFirstPayment,
  setPaymentDisclaimerModalState,
  openAdditionalChargeModal,
  shipmentPaymentTerms,
}: {
  isFirstPayment: boolean;
  setPaymentDisclaimerModalState: (state: boolean) => void;
  openAdditionalChargeModal: () => void;
  shipmentPaymentTerms: string;
}) => {
  const buttonState = useRecoilValue(payAdditionalChargeButtonState);
  if (isFirstPayment) {
    return (
      <Button
        variant={'primary-indigo'}
        className="mt-3"
        onClick={() => {
          if (shipmentPaymentTerms && shipmentPaymentTerms !== UserPaymentTerms.PREPAID) {
            openAdditionalChargeModal();
            return;
          }
          setPaymentDisclaimerModalState(true);
        }}
        isLoading={buttonState.isLoading}
        disabled={buttonState.isLoading}
      >
        Make Payment
        <ArrowNarrowRight className="w-4 h-4" />
      </Button>
    );
  }
  return (
    <Button
      variant={'primary-indigo'}
      className="mt-3"
      onClick={openAdditionalChargeModal}
      isLoading={buttonState.isLoading}
      disabled={buttonState.isLoading}
    >
      Pay additional charge
      <ArrowNarrowRight className="w-4 h-4" />
    </Button>
  );
};
