import { ShipmentCreationLoadingType } from '@/@types/QuoteForm';
import { Modal } from '@/components/Shared/Modal';
import { Preloader } from '@/components/Shared/Preloader';

export const CreateShipmentLoader = ({
  shipmentLoadingType,
  modalState,
  onCloseModal,
}: {
  shipmentLoadingType: ShipmentCreationLoadingType;
  modalState: boolean;
  onCloseModal: () => void;
}) => {
  const errorTypes = [
    ShipmentCreationLoadingType.Error,
    ShipmentCreationLoadingType.ThreeDSecureError,
  ];
  return (
    <Modal
      onCloseModal={onCloseModal}
      modalState={modalState}
      className="sm:w-[400px] w-[320px]"
      onCloseByClickOnBackdrop={errorTypes.includes(shipmentLoadingType)}
      showCloseIcon={errorTypes.includes(shipmentLoadingType)}
      isError={errorTypes.includes(shipmentLoadingType)}
      errorBody={
        shipmentLoadingType === ShipmentCreationLoadingType.Error ? (
          <>
            <div className="text-lg font-semibold mb-1 text-gray-900">Oops, System Overloaded</div>
            <div className="text-sm text-gray-600 text-center">
              We're experiencing high demand. The amount paid will be refunded to your card shortly.
              Please try again later
            </div>{' '}
          </>
        ) : (
          <>
            <div className="text-lg font-semibold mb-1 text-gray-900">Payment Failed</div>
            <div className="text-sm text-gray-600 text-center">
              Unfortunately, we were unable to process your payment. Please try another payment
              method.
            </div>{' '}
          </>
        )
      }
    >
      <>
        <Preloader className="m-auto text-freight-rate-primary-600 block w-[72px] h-[72px] mb-4" />
        {shipmentLoadingType === ShipmentCreationLoadingType.PaymentIntentCreation && (
          <>
            <div className="text-lg font-semibold mb-1 text-gray-900">Processing Payment ...</div>
            <div className="text-sm text-gray-600 text-center">
              Please wait while we securely process your payment.
            </div>{' '}
          </>
        )}
        {shipmentLoadingType === ShipmentCreationLoadingType.ShipmentCreation && (
          <>
            <div className="text-lg font-semibold mb-1 text-gray-900">Creating Shipment ...</div>
            <div className="text-sm text-gray-600 text-center">
              We're creating your shipment now. One moment, please.
            </div>{' '}
          </>
        )}
        {shipmentLoadingType === ShipmentCreationLoadingType.ShipmentLoadingMoreThan60s && (
          <>
            <div className="text-lg font-semibold mb-1 text-gray-900">Still working ...</div>
            <div className="text-sm text-gray-600 text-center">
              We're still creating your shipment. Thank you for your patience.
            </div>{' '}
          </>
        )}
      </>
    </Modal>
  );
};
