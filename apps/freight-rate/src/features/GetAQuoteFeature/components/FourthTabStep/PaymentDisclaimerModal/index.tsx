import { Button } from '@/components/Shared/Button';
import { Modal } from '@/components/Shared/Modal';

export const PaymentDisclaimerModal = ({
  modalState,
  onCloseModal,
  onAccept,
}: {
  modalState: boolean;
  onCloseModal: () => void;
  onAccept: () => void;
}) => {
  return (
    <Modal
      onCloseModal={onCloseModal}
      modalState={modalState}
      className="sm:w-[640px] w-[320px]"
      onCloseByClickOnBackdrop={false}
      showCloseIcon
    >
      <>
        <>
          <div className="text-xl font-semibold mb-4 text-gray-900 text-left w-full">
            Disclaimer and Agreement for Additional Charges
          </div>
          <div className="text-sm text-gray-600 text-left">
          By proceeding with this payment, you agree to the following terms:
            <div className="py-1"></div>
            In the event that an LTL (Less Than Truckload) carrier charges FreightRate.com for any additional accessorial fees related to your shipment (such as liftgate service, residential delivery, limited access, reclassification, redelivery, or other accessorial services) after the initial payment, documented proof must be provided to our team in order to dispute the charges. If the proper documentation or proof is not provided by you, the additional charges remain valid.
            <div className="py-1"></div>
            If these additional charges are not paid by you within a reasonable time frame upon notification, FreightRate.com reserves the right to collect payment for these fees directly from the card used in this transaction.
            <div className="py-1"></div>
            Your acceptance of this payment signifies your agreement to these terms.
          </div>
          <div className="w-full mt-8 flex justify-between gap-3">
            <Button
              variant={'tertiary-gray'}
              className="w-full"
              onClick={() => {
                onCloseModal();
              }}
            >
              Cancel
            </Button>
            <Button
              variant={'tertiary'}
              className="w-full"
              type="submit"
              onClick={() => {
                onAccept();
              }}
            >
              Accept
            </Button>
          </div>
        </>
      </>
    </Modal>
  );
};
