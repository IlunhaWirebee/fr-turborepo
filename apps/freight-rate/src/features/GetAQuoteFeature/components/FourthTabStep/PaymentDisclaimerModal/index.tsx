import { Button } from '@/components/Shared/Button';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { Modal } from '@/components/Shared/Modal';
import {
  disclaimerCheckboxLabel,
  getRawDisclaimerTextForLaterPayCases,
  rawDisclaimerText,
} from '@/features/GetAQuoteFeature/components/FourthTabStep/PaymentDisclaimerModal/constants';
import { ApiService } from '@/lib/services';
import { Form, Formik } from 'formik';

export const PaymentDisclaimerModal = ({
  shipmentAmount,
  modalState,
  onCloseModal,
  onAccept,
  shipmentId,
  paymentAttemptId,

  laterChargeDisclaimerTerms,
}: {
  shipmentAmount: number;
  modalState: boolean;
  onCloseModal: () => void;
  onAccept: (disclaimerId: string) => void;
  shipmentId?: number;
  paymentAttemptId?: string;
  laterChargeDisclaimerTerms?: string;
}) => {
  return (
    <Modal
      onCloseModal={onCloseModal}
      modalState={modalState}
      className="sm:w-[640px] w-[320px]"
      onCloseByClickOnBackdrop={false}
      showCloseIcon
    >
      <Formik
        initialValues={{ isUserAgreed: false }}
        onSubmit={async () => {
          const { agreementId } = await ApiService.post('/api/v2/post/saveDisclaimerAgreement', {
            shipmentAmount,
            shipmentId,
            paymentAttemptId,
            disclaimerTextShown: laterChargeDisclaimerTerms
              ? getRawDisclaimerTextForLaterPayCases(laterChargeDisclaimerTerms)
              : rawDisclaimerText,
            checkboxLabelShown: disclaimerCheckboxLabel,
          });
          onAccept(agreementId);
        }}
      >
        {({ values, isSubmitting }) => (
          <Form>
            <div className="text-xl font-semibold mb-4 text-gray-900 text-left w-full">
              Disclaimer and Agreement for Additional Charges
            </div>
            {laterChargeDisclaimerTerms ? (
              <div className="text-sm text-gray-600 text-left">
                By proceeding, you acknowledge and agree to the selected payment terms for your
                account/shipment: {laterChargeDisclaimerTerms.split('_').join(' ')}.
                <div className="py-1"></div>
                You agree to pay all charges incurred, including the initial shipment cost (where
                applicable based on your selected terms) and any subsequently incurred accessorial
                fees (such as liftgate service, residential delivery, limited access,
                reclassification, redelivery, or other additional services), strictly according to
                these agreed-upon payment terms.
                <div className="py-1"></div>
                In the event that an LTL carrier charges FreightRate.com for any additional
                accessorial fees related to your shipment after the initial booking, documented
                proof must be provided by you to our team within a reasonable timeframe in order to
                dispute the charges. If the proper documentation or proof is not provided by you,
                the additional charges remain valid and payable according to your agreed-upon
                payment terms.
                <div className="py-1"></div>
                Failure to pay any charges according to your agreed-upon payment terms may result in
                collection efforts by FreightRate.com, including but not limited to, charging a
                payment method on file (if applicable) or pursuing other collection remedies.
                <div className="py-1"></div>
                Your acceptance of these terms signifies your agreement to these conditions.
              </div>
            ) : (
              <div className="text-sm text-gray-600 text-left">
                By proceeding with this payment, you agree to the following terms:
                <div className="py-1"></div>
                In the event that an LTL (Less Than Truckload) carrier charges FreightRate.com for
                any additional accessorial fees related to your shipment (such as liftgate service,
                residential delivery, limited access, reclassification, redelivery, or other
                accessorial services) after the initial payment, documented proof must be provided
                to our team in order to dispute the charges. If the proper documentation or proof is
                not provided by you, the additional charges remain valid.
                <div className="py-1"></div>
                If these additional charges are not paid by you within a reasonable time frame upon
                notification, FreightRate.com reserves the right to collect payment for these fees
                directly from the card used in this transaction.
                <div className="py-1"></div>
                Your acceptance of this payment signifies your agreement to these terms.
              </div>
            )}

            <div className="w-full h-px bg-gray-300 my-4"></div>
            <div>
              <FormCheckbox
                name="isUserAgreed"
                label={disclaimerCheckboxLabel}
                className="border-gray-700"
                parentClassName="items-start"
                checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                variant={'secondary'}
                labelClassName={
                  'text-gray-600 font-normal text-sm cursor-pointer relative -top-0.5'
                }
                id="disclaimerCheckbox"
              />
            </div>
            <div className="w-full mt-8 flex justify-between gap-3">
              <Button
                variant={'tertiary-gray'}
                className="w-full"
                type="button"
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
                disabled={isSubmitting || !values.isUserAgreed}
                isLoading={isSubmitting}
              >
                Next
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};
