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
      className="sm:w-[640px] w-[320px] px-4 py-6 xl:py-10 xl:px-8 max-h-[95lvh]"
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
          <Form className="overflow-y-auto h-full flex flex-col">
            <div className="text-xl font-semibold mb-4 text-gray-900 text-left w-full">
              Disclaimer and Agreement for Additional Charges
            </div>
            {laterChargeDisclaimerTerms ? (
              <div className="text-sm text-gray-600 text-left">
                The Customer acknowledges and agrees that any additional charges, fees, or costs
                imposed by the carrier for services related to the pickup, transportation, or
                delivery of a shipment, including but not limited to accessorial charges, fuel
                surcharges, reweighs, reclassifications, dimensional adjustments, or other expenses,
                will be passed on to the Customer in full. This includes, without limitation, any
                additional charges resulting from incorrect or incomplete information provided by
                the Customer at the time of booking, such as inaccurate weight, dimensions, freight
                class, commodity description, or other shipment details. Such charges may arise due
                to changes in shipment characteristics, carrier requirements, or other
                circumstances, whether or not caused by the Customer’s incorrect information. All
                such charges will be added to the Customer’s invoice and are payable in accordance
                with the payment terms outlined in Section 3 of these{' '}
                <a
                  href="/terms"
                  className="text-blue-600 underline underline-offset-2"
                  target="_blank"
                >
                  TERMS AND CONDITIONS
                </a>
                . FREIGHTRATE will provide reasonable documentation of such charges upon request,
                subject to availability from the carrier. The Customer agrees to be responsible for
                all such charges, and failure to pay these charges may result in the application of
                late payment penalties or other remedies as described in these{' '}
                <a
                  href="/terms"
                  className="text-blue-600 underline underline-offset-2"
                  target="_blank"
                >
                  TERMS AND CONDITIONS
                </a>
                .
              </div>
            ) : (
              <div className="text-sm text-gray-600 text-left">
                The Customer acknowledges and agrees that any additional charges, fees, or costs
                imposed by the carrier for services related to the pickup, transportation, or
                delivery of a shipment, including but not limited to accessorial charges, fuel
                surcharges, reweighs, reclassifications, dimensional adjustments, or other expenses,
                will be passed on to the Customer in full. This includes, without limitation, any
                additional charges resulting from incorrect or incomplete information provided by
                the Customer at the time of booking, such as inaccurate weight, dimensions, freight
                class, commodity description, or other shipment details. Such charges may arise due
                to changes in shipment characteristics, carrier requirements, or other
                circumstances, whether or not caused by the Customer’s incorrect information. All
                such charges will be added to the Customer’s invoice and are payable in accordance
                with the payment terms outlined in Section 3 of these{' '}
                <a
                  href="/terms"
                  className="text-blue-600 underline underline-offset-2"
                  target="_blank"
                >
                  TERMS AND CONDITIONS
                </a>
                . FREIGHTRATE will provide reasonable documentation of such charges upon request,
                subject to availability from the carrier. The Customer agrees to be responsible for
                all such charges, and failure to pay these charges may result in the application of
                late payment penalties or other remedies as described in these{' '}
                <a
                  href="/terms"
                  className="text-blue-600 underline underline-offset-2"
                  target="_blank"
                >
                  TERMS AND CONDITIONS
                </a>
                .<div className="py-1"></div>
                If these additional charges are not paid within a reasonable time frame upon
                notification, FREIGHTRATE reserves the right to collect payments directly from the
                card used in this transaction.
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
