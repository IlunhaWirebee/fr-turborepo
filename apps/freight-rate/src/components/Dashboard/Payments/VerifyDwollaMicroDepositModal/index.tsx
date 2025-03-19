import { Modal } from '@/components/Shared/Modal';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Button } from '@/components/Shared/Button';
import { Form, Formik } from 'formik';
import { Input } from '@/components/Shared/Input';
import * as Yup from 'yup';
import { useAddDwollaFS } from '@/hooks/usePayments';
import { DwollaFoundingSource } from '@/@types/Payments';
import { useState } from 'react';
import { Paragraph } from '@/components/Typography/Paragraph';
import { AlertCircle } from '@/components/Shared/Icons';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { INVALID_STATE_CODE, TOO_MANY_ATTEMPTS_MESSAGE } from '@/constants/dwolla';

export const VerifyDwollaMicroDepositModal = ({
  modalState,
  setModalState,
  selectedFoundingSource,
}: {
  modalState: boolean;
  setModalState: (state: boolean) => void;
  selectedFoundingSource: DwollaFoundingSource | null;
}) => {
  const { verifyDwollaMicroDeposits, refreshPaymentMethods } = useAddDwollaFS();

  const VERIFYING_MODAL_CONTENT_STATE = 'verifying';
  const BLOCKED_MODAL_CONTENT_STATE = 'blocked';

  const [modalContentState, setModalContentState] = useState<'verifying' | 'blocked'>(
    VERIFYING_MODAL_CONTENT_STATE,
  );
  return (
    <Modal
      modalState={modalState}
      onCloseModal={() => {
        setModalState(false);
        if (modalContentState === BLOCKED_MODAL_CONTENT_STATE) {
          refreshPaymentMethods();
        }
      }}
      className="p-6 pb-0 items-start max-w-[720px] w-[90vw] no-scrollbar min-w-[330px] h-[90vh] sm:h-auto max-h-[95vh] overflow-y-auto"
    >
      <>
        {modalContentState === VERIFYING_MODAL_CONTENT_STATE && (
          <>
            <div className="flex gap-4 pb-6">
              <div className="flex items-center">
                <HeadingH4>Payment method verification</HeadingH4>
              </div>
            </div>
            <div className="relative w-full">
              <Formik
                validateOnBlur={false}
                initialValues={{ microDeposit1: '', microDeposit2: '', error: '' }}
                validationSchema={Yup.object({
                  microDeposit1: Yup.string().required('Required'),
                  microDeposit2: Yup.string().required('Required'),
                })}
                onSubmit={async (values, { setFieldError }) => {
                  try {
                    if (!selectedFoundingSource) {
                      return;
                    }
                    const { error } = await verifyDwollaMicroDeposits(
                      selectedFoundingSource.fundingSourceId,
                      values.microDeposit1,
                      values.microDeposit2,
                    );
                    if (!error) {
                      setModalState(false);
                      return;
                    }

                    if (
                      error?.code === INVALID_STATE_CODE &&
                      error?.message === TOO_MANY_ATTEMPTS_MESSAGE
                    ) {
                      setModalContentState(BLOCKED_MODAL_CONTENT_STATE);
                      return;
                    }

                    const errorMessage = error?._embedded
                      ? error._embedded.errors[0].message
                      : error.message;
                    setFieldError('error', errorMessage);
                  } catch (error) {
                    console.error('error', error);
                  }
                }}
              >
                {({ isSubmitting, errors }) => (
                  <Form className="">
                    <div className="mb-4 w-full">
                      <Input
                        name="microDeposit1"
                        label="First amount"
                        placeholder="0.00"
                        inputMask="9.99"
                      />
                      <Input
                        name="microDeposit2"
                        label="Second amount"
                        placeholder="0.00"
                        inputMask="9.99"
                      />
                    </div>
                    {errors.error && (
                      <div className="text-error-600 text-sm my-4">{errors.error}</div>
                    )}
                    <div className="w-full mt-8 flex justify-between gap-3 pb-6">
                      <Button
                        variant={'tertiary-gray'}
                        className="w-full"
                        type="button"
                        onClick={() => {
                          setModalState(false);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant={'tertiary'}
                        className="w-full"
                        type="submit"
                        isLoading={isSubmitting}
                        disabled={isSubmitting}
                      >
                        Verify
                      </Button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </>
        )}
        {modalContentState === BLOCKED_MODAL_CONTENT_STATE && (
          <>
            <div className="pb-6 w-full flex justify-center">
              <div className="flex items-center flex-col gap-6 justify-center max-w-[440px] text-center">
                <div className="w-16 h-16 flex items-center justify-center border rounded-full border-warning-400">
                  <AlertCircle className="w-8 h-8 text-warning-400 " />
                </div>
                <HeadingH3>You have reached max attempts allowed</HeadingH3>
                <Paragraph>
                  You have three attempts to correctly input the two posted micro-deposit amounts.
                  If all attempts fail, the system removes the payment method and you should wait 48
                  hours before re-adding it. Then, add new payment method and verify using the new
                  amounts.
                </Paragraph>
              </div>
            </div>
          </>
        )}
      </>
    </Modal>
  );
};
