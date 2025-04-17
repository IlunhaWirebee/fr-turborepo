import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Button } from '@/components/Shared/Button';
import { Container } from '@/components/Shared/Container';
import { FeatureIconSlot } from '@/components/Shared/FeatureIconSlot';
import { KeyIcon, Mail } from '@/components/Shared/Icons';
import { Input } from '@/components/Shared/Input';
import { Label } from '@/components/Shared/Label';
import { Section } from '@/components/Shared/Section';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { useResetPassword } from '@/hooks/useResetPassword';
import { VALIDATION_RULES } from '@/lib/validations';
import { alertState } from '@/states';
import { Form, Formik, FormikValues, useFormikContext } from 'formik';
import { ArrowLeft } from 'lucide-react';
import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { useSetRecoilState } from 'recoil';
import * as Yup from 'yup';

export const ResetPasswordFeature = () => {
  const [currentPageStep, setCurrentPageStep] = useState<1 | 2>(1);
  const { sendResetPasswordEmail } = useResetPassword();

  const pageStepsComponents = [
    { pageStep: 1, component: EmailForm },
    { pageStep: 2, component: CheckYourEmail },
  ];

  return (
    <>
      <DashboardMainSlot>
        <Head>
          <meta name="robots" content="noindex" />
        </Head>
        <Section>
          <Container>
            <div className="flex flex-col items-center justify-start lg:min-h-[50vh]">
              <div className="w-full max-w-[360px] flex flex-col gap-8 items-center">
                <Formik
                  onSubmit={async (values, { setFieldError, setSubmitting }) => {
                    setSubmitting(true);
                    const response = await sendResetPasswordEmail(values.email.toLocaleLowerCase());
                    if (!response.success && response?.error) {
                      setFieldError('email', response.error);
                      return;
                    }
                    setCurrentPageStep(2);
                    setSubmitting(false);
                  }}
                  initialValues={{
                    email: '',
                  }}
                  validationSchema={Yup.object({
                    email: Yup.string()
                      .email('Invalid email address')
                      .required('Required')
                      .matches(VALIDATION_RULES.email, 'Invalid email address'),
                  })}
                >
                  {({ isSubmitting }) => {
                    return (
                      <>
                        {pageStepsComponents
                          .filter((item) => item.pageStep === currentPageStep)
                          .map((pageStepsComponent, index) => {
                            const Component = pageStepsComponent.component;
                            return (
                              <Component
                                key={index}
                                setCurrentPageStep={setCurrentPageStep}
                                isSubmitting={isSubmitting}
                              />
                            );
                          })}
                      </>
                    );
                  }}
                </Formik>
              </div>
            </div>
          </Container>
        </Section>
      </DashboardMainSlot>
    </>
  );
};

const EmailForm = ({ isSubmitting }) => {
  return (
    <>
      <div className="flex flex-col gap-6 items-center">
        <FeatureIconSlot icon={KeyIcon} />
        <div className="flex flex-col gap-3">
          <HeadingH1 className="sm:text-3xl sm:leading-[38px] text-center">
            Forgot password?
          </HeadingH1>
          <Paragraph className="text-center">
            No worries, we’ll send you reset instructions.
          </Paragraph>
        </div>
      </div>
      <div className="w-full">
        <Form>
          <div>
            <Label htmlFor="email" className="mb-1.5 inline-block leading-5">
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute top-3.5 left-3 w-5 h-5 text-gray-500 z-10" />
              <Input
                name="email"
                type="email"
                placeholder="Enter your email"
                errorIconClassName="top-4"
                className="mb-6"
                inputClassName={'pr-6 pl-11 py-2.5 h-12 placeholder:text-base text-base'}
              ></Input>
            </div>
          </div>
          <div></div>

          <Button
            variant={'tertiary'}
            className="w-full"
            type="submit"
            disabled={isSubmitting}
            isLoading={isSubmitting}
          >
            Receive email with restore link
          </Button>
        </Form>
      </div>
      <div className="text-center">
        <Link
          href="/login"
          className="text-sm text-gray-600 hover:underline font-semibold inline-block"
        >
          <ArrowLeft className="inline-block w-4 h-4 mr-1.5 " />
          Back to Log in
        </Link>
      </div>
    </>
  );
};

const CheckYourEmail = ({ setCurrentPageStep }) => {
  const { sendResetPasswordEmail } = useResetPassword();
  const { values }: { values: any } = useFormikContext<{ values: FormikValues }>();
  const setAlertState = useSetRecoilState(alertState);
  const handleResendEmail = async () => {
    if (!values?.email) {
      setCurrentPageStep(1);
      return;
    }
    await sendResetPasswordEmail(values.email);

    setAlertState({
      show: true,
      text: 'Email sent. Check your email and open the link we sent to continue.',
      textClassName: 'pr-10 sm:pr-0',
    });
  };
  return (
    <>
      <div className="flex flex-col gap-6 items-center">
        <FeatureIconSlot icon={Mail} />

        <div className="flex flex-col gap-3">
          <HeadingH1 className="sm:text-3xl sm:leading-[38px] text-center">
            Check your email
          </HeadingH1>
          <Paragraph className="text-center">
            We sent a password reset link to
            <br />
            <span className="font-medium">{values?.email}</span>
          </Paragraph>
        </div>
      </div>

      <div className="text-center">
        <span className="text-sm text-gray-600">Didn’t receive the email?</span>
        <Button
          variant={'link'}
          onClick={handleResendEmail}
          className="text-sm text-golden-700 hover:underline font-semibold inline-block ml-1"
        >
          Click to resend
        </Button>
      </div>

      <div className="text-center">
        <Link
          href="/login"
          className="text-sm text-gray-600 hover:underline font-semibold inline-block"
        >
          <ArrowLeft className="inline-block w-4 h-4 mr-1.5 " />
          Back to Log in
        </Link>
      </div>
    </>
  );
};
