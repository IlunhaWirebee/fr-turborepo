import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Button } from '@/components/Shared/Button';
import { Form, Formik } from 'formik';
import { Input } from '@/components/Shared/Input';
import { FormSelect } from '@/components/Shared/Select';
import * as Yup from 'yup';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { useAddDwollaFS } from '@/hooks/usePayments';
import { useRecoilState } from 'recoil';
import { addDwollaFoundingSourceFormStep } from '@/states/payment';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { useState } from 'react';
import Link from 'next/link';
import {
  AddDwollaPaymentMethodSource,
  BANK_ALREADY_EXIST,
  BANK_WAS_ADDED,
  DWOLLA_VALIDATION_ERROR_CODE,
  SOMETHING_WENT_WRONG,
} from '@/constants/dwolla';
import { Check } from '@/components/Shared/Icons';

export const AddDwollaPaymentMethod = ({
  closeModal,
  source = AddDwollaPaymentMethodSource.PAYMENT_PAGE,
}: {
  closeModal: () => void;
  source?: AddDwollaPaymentMethodSource;
}) => {
  const [step, setStep] = useRecoilState(addDwollaFoundingSourceFormStep);
  const { createDwollaFundingSource } = useAddDwollaFS();
  const [agreementsValue, setAgreementsValue] = useState<boolean>(false);
  const [agreementsTouched, setAgreementsTouched] = useState<boolean>(false);

  function checkAgreementValue() {
    if (!agreementsValue) {
      setAgreementsTouched(true);
    }
  }

  return (
    <>
      {step === 1 && (
        <>
          <div className="flex gap-4 pb-6">
            <div className="flex items-center">
              <HeadingH4>Add new payment method</HeadingH4>
            </div>
          </div>
          <div className="relative w-full">
            <Formik
              validateOnBlur={false}
              initialValues={{
                accountNumber: '',
                routingNumber: '',
                type: undefined,
                name: '',
                error: '',
                agreements: false,
              }}
              validationSchema={Yup.object({
                accountNumber: Yup.string().required('Required'),
                routingNumber: Yup.string().required('Required'),
                type: Yup.string().required('Required'),
                name: Yup.string()
                  .required('Required')
                  .max(50, 'Name must be no greater than 50 characters long'),
                agreements: Yup.boolean().isTrue('Required'),
              })}
              onSubmit={async (values, { setFieldError, setFieldTouched }) => {
                try {
                  await createDwollaFundingSource(values);
                  setStep(2);
                } catch (error: any) {
                  if (
                    error?.response?.data?.error &&
                    error?.response?.data?.error.code === DWOLLA_VALIDATION_ERROR_CODE
                  ) {
                    const errors = error?.response?.data?.error._embedded.errors;
                    errors.forEach((error) => {
                      const field = error.path.slice(1);
                      if (field === 'accountNumber' || field === 'routingNumber') {
                        setFieldError(field, error.message);
                        setFieldTouched(field);
                      }
                    });
                    return;
                  }
                  const errorMessage = error?.response?.data?.error?.message;
                  if (!errorMessage) {
                    setFieldError('error', SOMETHING_WENT_WRONG);
                    return;
                  }
                  if (errorMessage.includes(BANK_ALREADY_EXIST)) {
                    setFieldError('error', BANK_WAS_ADDED);
                    return;
                  }

                  setFieldError('error', errorMessage);
                }
              }}
            >
              {({ isSubmitting, errors, setFieldValue }) => (
                <Form className="">
                  <div className="mb-4 w-full">
                    <Input name="routingNumber" label="Routing number*" placeholder="Enter" />
                    <Input name="accountNumber" label="Account number*" placeholder="Enter" />
                    <FormSelect
                      name="type"
                      label="Account type*"
                      values={[
                        {
                          value: 'checking',
                          label: 'Checking',
                        },
                        {
                          value: 'savings',
                          label: 'Savings',
                        },
                      ]}
                      className="mb-5"
                      selectContentClassName="z-[101]"
                      placeholder="Select account type"
                    ></FormSelect>
                    <Input name="name" label="Name*" placeholder="John Doe's Checking" />
                    <div className="mb-6">
                      <FormCheckbox
                        onChange={(event) => {
                          setAgreementsValue(event);
                          setFieldValue('agreements', event);
                        }}
                        error={agreementsTouched && !agreementsValue ? 'Required' : undefined}
                        name="agreements"
                        id="agreements"
                        variant={'secondary'}
                        label={<DwollaAgrement />}
                        checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                        parentClassName="items-start"
                      />
                    </div>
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
                        closeModal();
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
                      onClick={() => checkAgreementValue()}
                    >
                      Next
                    </Button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </>
      )}
      {step === 2 && (
        <div className="min-h-[35vh] flex items-center justify-center flex-col gap-4">
          <div className="border-2 rounded-full border-green-600 w-14 h-14 flex items-center justify-center">
            <Check className="w-8 h-8 text-green-600" />
          </div>

          <HeadingH3>Bank account added</HeadingH3>
          <Paragraph className="text-center">
            Thank you for submitting your information. You will receive two small deposits in your
            bank account within 1-2 business days.{' '}
            {source === AddDwollaPaymentMethodSource.GET_A_QUOTE_PAGE ? (
              <>
                Please return to the{' '}
                <Link href={'/dashboard/payments'} className="text-blue-600" target="_blank">
                  Payment methods page
                </Link>{' '}
                and enter the amounts to verify your bank account.
              </>
            ) : (
              <>Please return to this page and enter the amounts to verify your bank account. </>
            )}
          </Paragraph>
        </div>
      )}
    </>
  );
};

const DwollaAgrement = () => {
  return (
    <p className="text-sm text-gray-700">
      By submitting this form, you agree to Freight Rate's{' '}
      <a href="/terms" target="_blank" className="underline">
        Terms and Conditions
      </a>{' '}
      and{' '}
      <a href="/privacy-policy" target="_blank" className="underline">
        Privacy Policy
      </a>{' '}
      as well as our partner Dwolla’s Account{' '}
      <a
        href="https://www.dwolla.com/legal/dwolla-account-terms-of-service"
        target="_blank"
        className="underline"
      >
        Terms of Service
      </a>{' '}
      and{' '}
      <a href="https://www.dwolla.com/legal/privacy" target="_blank" className="underline">
        Privacy Policy
      </a>
      . Dwolla is our backend software provider. Dwolla’s API, and their relationship with financial
      institutions, enables us to offer banking services and products.
    </p>
  );
};
