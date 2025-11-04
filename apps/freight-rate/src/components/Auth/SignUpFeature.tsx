import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { SignUpAgreements } from '@/components/Auth/SignUpAgreements';
import { useAuth } from '@/auth';
import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { Container } from '@/components/Shared/Container';
import Head from 'next/head';
import { DashboardMainSlot } from '../Dashboard/MainSlot';
import SignUpBg from '../../../public/assets/images/sign-up-bg.jpg';
import Image from 'next/image';
import { Paragraph } from '../Typography/Paragraph';
import { InputLarge } from '../Shared/InputLarge';
import { FormCheckbox } from '../Shared/Checkbox';
import { InputPhone } from '../Shared/InputPhone';
import { affiliateIdState, verifyPhoneState } from '@/states';
import { useRecoilValue } from 'recoil';
import { Button } from '@/components/Shared/Button';
import {
  baseSignUpSchemaObject,
  CompanyType,
  fullSignUpSchemaObject,
} from '@/components/Auth/constants';
import { RadioBoxClassic } from '@/components/Shared/RadioBoxGroup';
import { formatStringToFirstCapitalLetter } from '@/lib/helpers';
import { buildQueryParams } from '@/lib/utils';
import { CheckCircle } from 'lucide-react';
import PinField from 'react-pin-field';
import { PencilLine, Refresh } from '@/components/Shared/Icons';
import { useTimer } from '@/hooks/useTimer';
import { PhoneNumber } from '@/components/Shared/PhoneNumber';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
import { phoneNumberValidation } from '@/lib/validations';
import {
  COOKIE_VERIFY_PHONE_NAME,
  VERIFY_PHONE_QUERY_FALSE_PARAM,
  VERIFY_PHONE_QUERY_TRUE_PARAM,
} from '@/components/HandleVerifyPhoneUrlParams/constants';

enum SignUpFormStage {
  PhoneVerification = 'phoneVerification',
  FullForm = 'fullForm',
}

export const SignUpFeatureWrapper = ({ query }) => {
  const verifyPhoneUrlState = useRecoilValue(verifyPhoneState);
  if (
    !verifyPhoneUrlState.isLoaded &&
    query?.[COOKIE_VERIFY_PHONE_NAME] !== VERIFY_PHONE_QUERY_TRUE_PARAM
  ) {
    return null;
  }
  return <SignUpFeature query={query} />;
};

const PHONE_VERIFICATION_VISIBLE_TRUE = 'true';

function SignUpFeature({ query }) {
  const verifyPhoneUrlState = useRecoilValue(verifyPhoneState);
  const [formStage, setFormStage] = useState<SignUpFormStage>(() => {
    if (
      verifyPhoneUrlState?.value === VERIFY_PHONE_QUERY_TRUE_PARAM ||
      query?.[COOKIE_VERIFY_PHONE_NAME] === VERIFY_PHONE_QUERY_TRUE_PARAM
    ) {
      return SignUpFormStage.PhoneVerification;
    }
    if (
      verifyPhoneUrlState?.value === VERIFY_PHONE_QUERY_FALSE_PARAM ||
      query?.[COOKIE_VERIFY_PHONE_NAME] === VERIFY_PHONE_QUERY_FALSE_PARAM
    ) {
      return SignUpFormStage.FullForm;
    }
    if (process.env.NEXT_PUBLIC_PHONE_VERIFICATION_VISIBLE !== PHONE_VERIFICATION_VISIBLE_TRUE) {
      return SignUpFormStage.FullForm;
    }
    return SignUpFormStage.PhoneVerification;
  });

  const [verifiedPhone, setVerifiedPhone] = useState<string>('');

  return (
    <>
      <Head>
        <title>Sign Up Platform | Freight Rate</title>
        <meta
          name="description"
          content="Get instant freight quotes with Freight Rate streamlined sign-up system, tailored for logistic excellence."
        />
        <meta name="robots" content="noindex" />
      </Head>
      <DashboardMainSlot>
        <Container className="relative overflow-hidden">
          <div className="absolute w-full h-full blur-md z-[1]">
            <Image
              src={SignUpBg}
              alt="Sign Up Background Image"
              className="w-full h-auto object-contain object-top"
            />
          </div>
          <div className="relative min-h-screen flex-col items-center justify-center lg:max-w-2xl py-12 lg:px-8 mx-auto">
            {formStage === SignUpFormStage.PhoneVerification ? (
              <SignUpPhoneVerification
                setPhone={setVerifiedPhone}
                setFullFormActive={() => {
                  setFormStage(SignUpFormStage.FullForm);
                }}
              />
            ) : (
              <SignUpForm
                verifiedPhone={verifiedPhone}
                setFormStage={setFormStage}
                setVerifiedPhone={setVerifiedPhone}
                query={query}
              />
            )}
          </div>
        </Container>
      </DashboardMainSlot>
    </>
  );
}

const SignUpForm = ({
  verifiedPhone,
  setFormStage,
  setVerifiedPhone,
  query,
}: {
  verifiedPhone: string;
  setFormStage: (stage: SignUpFormStage) => void;
  setVerifiedPhone: (phone: string) => void;
  query: any;
}) => {
  const { signUp } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [agreementsValue, setAgreementsValue] = useState<boolean>(false);
  const [agreementsTouched, setAgreementsTouched] = useState<boolean>(false);
  const affiliateId = useRecoilValue(affiliateIdState);
  const verifyPhoneUrlState = useRecoilValue(verifyPhoneState);

  const [validationSchema, setValidationSchema] = useState<Yup.ObjectSchema<{}> | undefined>(
    baseSignUpSchemaObject,
  );

  const router = useRouter();

  function checkAgreementValue() {
    if (!agreementsValue) {
      setAgreementsTouched(true);
    }
  }

  const isPhoneVerificationEnabled = useMemo(() => {
    if (
      verifyPhoneUrlState.value === VERIFY_PHONE_QUERY_TRUE_PARAM ||
      query?.[COOKIE_VERIFY_PHONE_NAME] === VERIFY_PHONE_QUERY_TRUE_PARAM
    ) {
      return true;
    }
    if (
      verifyPhoneUrlState.value === VERIFY_PHONE_QUERY_FALSE_PARAM ||
      query?.[COOKIE_VERIFY_PHONE_NAME] === VERIFY_PHONE_QUERY_FALSE_PARAM
    ) {
      return false;
    }
    return process.env.NEXT_PUBLIC_PHONE_VERIFICATION_VISIBLE === 'true';
  }, [verifyPhoneUrlState, query]);

  return (
    <Formik
      validateOnBlur={false}
      enableReinitialize={true}
      initialValues={{
        email: '',
        firstName: '',
        lastName: '',
        companyName: '',
        officeNumber: '',
        phone: verifiedPhone,
        password: '',
        confirmPassword: '',
        agreements: '',
        companyType: '',
      }}
      validationSchema={validationSchema}
      onSubmit={async (values, { setSubmitting, setFieldError }) => {
        if (!agreementsValue) {
          return;
        }
        setSubmitting(true);
        setError(null);
        console.time('signUp');

        let body = {};
        if (values.companyType === CompanyType.COMPANY) {
          body = {
            ...values,
            officeNumber: values.officeNumber === '+1' ? '' : values.officeNumber,
            email: values.email.toLowerCase(),
            affiliateId,
            isIndividualUser: 'false',
          };
        } else {
          body = {
            ...values,
            officeNumber: values.phone,
            companyName: `${formatStringToFirstCapitalLetter(
              values.firstName,
            )} ${formatStringToFirstCapitalLetter(values.lastName)}`,
            email: values.email.toLowerCase(),
            affiliateId,
            isIndividualUser: 'true',
          };
        }

        const res = await signUp(body as any);

        console.timeEnd('signUp');
        if (!res?.success) {
          res?.error ? setFieldError(res.fieldName, res.error) : setError('Something went wrong');
          setSubmitting(false);
          return;
        }
        router
          .push(
            `/confirm-email?${buildQueryParams({
              refreshToken: res.refreshToken,
              email: values.email.toLowerCase(),
            })}`,
          )
          .then(() => {
            setSubmitting(false);
          });
      }}
    >
      {({ isSubmitting, values, errors, touched }) => {
        return (
          <SignUpFormSlot>
            <div className="relative">
              <InputPhone
                name="phone"
                label="Mobile number*"
                placeholder="Enter your number"
                isLargeInput={true}
                data-1p-ignore
                disabled={isPhoneVerificationEnabled}
                className={isPhoneVerificationEnabled ? 'mb-1.5' : ''}
              >
                {isPhoneVerificationEnabled ? (
                  <div className="flex gap-2 items-center text-sm font-medium absolute right-3 top-1/2 -translate-y-1/2 opacity-60">
                    <span>Verified</span>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </div>
                ) : null}
              </InputPhone>
              {isPhoneVerificationEnabled ? (
                <div className="w-full flex justify-end">
                  <Button
                    className="text-xs text-gray-500 font-medium hover:underline hover:text-gray-600 cursor-pointer h-auto p-0.5"
                    variant="link"
                    onClick={(e) => {
                      e.preventDefault();
                      setFormStage(SignUpFormStage.PhoneVerification);
                      setVerifiedPhone('');
                    }}
                  >
                    Change number
                  </Button>
                </div>
              ) : null}
            </div>
            <InputLarge name="email" type="email" label="Email*" data-1p-ignore></InputLarge>
            <InputLarge
              name="firstName"
              type="text"
              label="First name*"
              inputClassName={'pr-6'}
              data-1p-ignore
            ></InputLarge>
            <InputLarge
              name="lastName"
              type="text"
              label="Last name*"
              inputClassName={'pr-6'}
              data-1p-ignore
            ></InputLarge>

            <div className="mb-5">
              <div className="flex gap-3">
                <RadioBoxClassic
                  name="companyType"
                  title="Company"
                  value={CompanyType.COMPANY}
                  className="border-gray-900"
                  onChange={() => {
                    setValidationSchema(fullSignUpSchemaObject);
                  }}
                />
                <RadioBoxClassic
                  name="companyType"
                  title="Individual"
                  value={CompanyType.INDIVIDUAL}
                  className="border-gray-900"
                  onChange={() => {
                    setValidationSchema(baseSignUpSchemaObject);
                  }}
                />
              </div>
              {errors['companyType'] && touched['companyType'] && (
                <div className="mt-1 text-sm text-error-500 text-left">{errors['companyType']}</div>
              )}
            </div>

            {values.companyType === 'company' && (
              <>
                <InputLarge
                  name="companyName"
                  type="text"
                  label="Company name*"
                  inputClassName={'pr-6'}
                  data-1p-ignore
                ></InputLarge>

                <InputPhone
                  name="officeNumber"
                  label="Office number"
                  placeholder="Enter your number"
                  isLargeInput={true}
                  data-1p-ignore
                ></InputPhone>
              </>
            )}

            <InputLarge
              name="password"
              type="password"
              label="Password*"
              showPasswordEye
            ></InputLarge>
            <InputLarge
              name="confirmPassword"
              type="password"
              label="Confirm password*"
              showPasswordEye
            ></InputLarge>

            <div className="mb-6">
              <FormCheckbox
                onChange={(event) => {
                  setAgreementsValue(event);
                }}
                error={agreementsTouched && !agreementsValue ? 'Required' : undefined}
                name="agreements"
                id="agreements"
                variant={'secondary'}
                label={<SignUpAgreements />}
                checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
              />
            </div>
            {error && <div className="mb-2 text-sm text-error-500 text-left">{error}</div>}
            <Button
              onClick={() => {
                checkAgreementValue();
              }}
              isLoading={isSubmitting}
              disabled={isSubmitting}
              className="w-full flex justify-center text-base"
              type="submit"
              variant={'tertiary'}
            >
              Get started
            </Button>
          </SignUpFormSlot>
        );
      }}
    </Formik>
  );
};

enum PhoneVerificationStep {
  InputPhone = 'inputPhone',
  CodeSent = 'codeSent',
  MaxVerifyAttemptsReached = 'maxVerifyAttemptsReached',
}
const MAX_RESEND_ATTEMPTS = 1;
const MAX_ATTEMPTS_REACHED_API_MESSAGE = 'Max check attempts reached';

const SignUpPhoneVerification = ({ setPhone, setFullFormActive }) => {
  const [step, setStep] = useState<PhoneVerificationStep>(PhoneVerificationStep.InputPhone);
  const [timer, setTimer] = useState(true);
  const [loading, setLoading] = useState(false);
  const [pinError, setPinError] = useState(null);
  const pinField = useRef(null);
  const [resendAttempts, setResendAttempts] = useState(0);
  const { sendPhoneNumberVerification, verifyPhoneSecretCode } = useAuth();

  const [isVerifying, setIsVerifying] = useState(false);
  const [pinResetKey, setPinResetKey] = useState(0);
  const lastAttemptRef = useRef<string | null>(null);

  return (
    <Formik
      onSubmit={async (values, { setFieldError }) => {
        setPhone(values.phone);
        try {
          await sendPhoneNumberVerification({ phone: values.phone });
          setStep(PhoneVerificationStep.CodeSent);
        } catch (error: any) {
          if (error?.response?.data?.error) {
            setFieldError('phone', error?.response?.data?.error);
          }
          console.error('Error sending phone number verification:', error);
        }
      }}
      initialValues={{
        phone: '',
        verificationCode: '',
      }}
      validationSchema={Yup.object({
        phone: Yup.string()
          .required('Required')
          .test('phone', 'Please enter valid phone number', phoneNumberValidation),
      })}
    >
      {({ isSubmitting, values, setFieldValue, setFieldError, setFieldTouched }) => {
        return (
          <SignUpFormSlot>
            {step === PhoneVerificationStep.InputPhone ? (
              <>
                <InputPhone
                  name="phone"
                  label="Phone number"
                  placeholder="Enter your number"
                  isLargeInput={true}
                  data-1p-ignore
                ></InputPhone>
                <Button
                  isLoading={isSubmitting}
                  disabled={isSubmitting}
                  className="w-full flex justify-center text-base h-11"
                  type="submit"
                  variant={'tertiary'}
                >
                  Verify with SMS code
                </Button>
              </>
            ) : null}
            {step === PhoneVerificationStep.CodeSent ? (
              <>
                <div className="mb-5 space-y-[8px]">
                  <div className="flex justify-center mb-4">
                    <div className="flex flex-col items-start justify-center w-[230px] text-sm">
                      <span className="text-gray-400">Phone number</span>
                      <div className="flex gap-1 items-center">
                        <div className="text-gray-700 font-semibold">
                          <PhoneNumber phoneNumber={values.phone} />
                        </div>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                className="text-xs text-gray-900 hover:bg-gray-100 cursor-pointer h-auto p-[3px] rounded-sm relative -bottom-px"
                                variant="link"
                                onClick={async (e) => {
                                  e.preventDefault();
                                  setStep(PhoneVerificationStep.InputPhone);
                                  await setFieldValue('phone', '+1');
                                  await setFieldTouched('phone', false);
                                  setPinError(false);
                                }}
                              >
                                <PencilLine className="w-[13px] h-[13px] inline-block " />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Change number</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center mb-4">
                    <div className="w-[230px] text-sm text-gray-500">Please enter the SMS code</div>
                  </div>
                  <div className="flex gap-3 justify-center">
                    <PinField
                      key={pinResetKey} // forces fresh mount after a failed attempt
                      disabled={loading || isVerifying}
                      length={4}
                      ref={pinField}
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      className="pin-input placeholder:text-gray-300"
                      onComplete={async (secret) => {
                        // prevent duplicate calls with same code or during verification
                        if (isVerifying) return;
                        if (lastAttemptRef.current === secret && pinError) return;

                        setIsVerifying(true);
                        setLoading(true);
                        setPinError(false);
                        lastAttemptRef.current = secret;

                        try {
                          const response = await verifyPhoneSecretCode({
                            phone: values.phone,
                            code: secret,
                          });

                          if (response?.success && response?.result?.valid) {
                            setIsVerifying(false);
                            setLoading(false);
                            setFullFormActive();
                            return;
                          }

                          setPinError(true);
                          setPinResetKey((k) => k + 1);

                          // If server signals max attempts:
                          if (response?.error === MAX_ATTEMPTS_REACHED_API_MESSAGE) {
                            setStep(PhoneVerificationStep.MaxVerifyAttemptsReached);
                          }
                        } catch (error: any) {
                          console.error(
                            `<verifyPhoneSecretCode> phone: ${values.phone}, error`,
                            error,
                          );

                          // NETWORK/OTHER ERROR → treat like invalid to avoid stuck state
                          setPinError(true);
                          setPinResetKey((k) => k + 1);
                          setTimeout(() => {
                            const nodes = pinField.current as unknown as HTMLInputElement[] | null;
                            nodes?.[0]?.focus?.();
                          }, 0);

                          if (error?.response?.data?.error === MAX_ATTEMPTS_REACHED_API_MESSAGE) {
                            setStep(PhoneVerificationStep.MaxVerifyAttemptsReached);
                          }
                        } finally {
                          setIsVerifying(false);
                          setLoading(false);
                        }
                      }}
                    />
                  </div>
                  {pinError ? (
                    <div className="w-auto flex justify-center text-error-500 text-sm mt-2">
                      {'Code incorrect. Try again'}
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-col items-center justify-center gap-1">
                  <div className="text-xs font-medium text-gray-600 text-center">
                    If you didn't receive the verification code try the following
                  </div>
                  <div className="flex items-center">
                    <Button
                      className="shadow-none !bg-white -ml-4"
                      variant="ghost"
                      disabled={isSubmitting || timer || resendAttempts >= MAX_RESEND_ATTEMPTS}
                      type="button"
                      onClick={async () => {
                        setResendAttempts((prev) => prev + 1);
                        setTimer(true);
                        await sendPhoneNumberVerification({
                          phone: values.phone,
                        });
                      }}
                    >
                      <Refresh className="w-4" />
                      Resend Code
                    </Button>
                    {resendAttempts >= MAX_RESEND_ATTEMPTS ? (
                      <span className="text-xs font-medium text-gray-600 relative -left-2">
                        (Limit reached)
                      </span>
                    ) : null}

                    {timer ? (
                      <Timer
                        onTimeout={() => {
                          setTimer(false);
                        }}
                      />
                    ) : null}
                  </div>{' '}
                </div>
              </>
            ) : null}
            {step === PhoneVerificationStep.MaxVerifyAttemptsReached ? (
              <>
                <div className="text-center text-error-500">
                  You've reached the maximum number of verification attempts. Your phone number is
                  temporarily blocked—please try again later.
                </div>
                <div className="flex gap-2 w-full mt-8">
                  <Button
                    className="w-full flex justify-center text-base h-11 border-gray-300 border"
                    type="button"
                    variant="secondary"
                    onClick={async () => {
                      setResendAttempts(0);
                      setTimer(false);
                      await setFieldValue('phone', '+1');
                      await setFieldTouched('phone', false);
                      setPinError(false);
                      setStep(PhoneVerificationStep.InputPhone);
                    }}
                  >
                    Change number
                  </Button>
                  <Button
                    className="w-full flex justify-center text-base h-11"
                    type="button"
                    variant={'tertiary'}
                    href={'/'}
                  >
                    Close
                  </Button>
                </div>
              </>
            ) : null}
          </SignUpFormSlot>
        );
      }}
    </Formik>
  );
};
const Timer = ({ onTimeout }: { onTimeout: () => void }) => {
  const time = useTimer({ delay: 60, onTimeout });

  return <div className="text-sm text-gray-900 font-semibold">{time}</div>;
};

const SignUpFormSlot = ({ children }) => {
  return (
    <Form>
      <div className="rounded-xl border border-gray-200 bg-card text-card-foreground shadow-xl pt-[44px] pb-[50px] lg:px-[50px] px-5 relative z-[2]">
        <h1 className="text-3xl font-semibold tracking-tight text-center">Sign up free account</h1>

        <Paragraph className="text-center mt-3 mb-8">Get unlimited freight quotes 24/7</Paragraph>
        {children}
      </div>
    </Form>
  );
};
