import { Container } from '@/components/Shared/Container';
import { CheckCircle, KeyIcon, LockUnlock_04 } from '@/components/Shared/Icons';
import { Section } from '@/components/Shared/Section';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { ArrowLeft, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import * as Yup from 'yup';
import { Form, Formik } from 'formik';
import { Label } from '@/components/Shared/Label';
import { VALIDATION_RULES } from '@/lib/validations';
import { FeatureIconSlot } from '@/components/Shared/FeatureIconSlot';
import { useConfirmResetPassword } from '@/hooks/useConfirmResetPassword';
import { Preloader } from '@/components/Shared/Preloader';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { ApiService } from '@/lib/services';
import { useAuth } from '@/auth';
import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Button } from '@/components/Shared/Button';
import { Input } from '@/components/Shared/Input';

export const ResetPasswordConfirmFeature = () => {
  const [currentPageStep, setCurrentPageStep] = useState<1 | 2>(1);
  const { confirmStatus, error, token, email } = useConfirmResetPassword();

  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

  const pageStepsComponents = [
    { pageStep: 1, component: SetNewPassword },
    { pageStep: 2, component: PasswordResetSuccess },
  ];
  return (
    <>
      <DashboardMainSlot>
        <Section>
          <Container>
            <div className="flex flex-col items-center justify-start lg:min-h-[50vh]">
              {!confirmStatus && !error && (
                <div className="h-full lg:min-h-[50vh] flex items-center justify-start">
                  <Preloader className="mx-auto text-freight-rate-primary-600 sm:w-[200px] sm:h-[200px] w-[140px] h-[140px] " />
                </div>
              )}

              {confirmStatus && !error && (
                <div className="w-full max-w-[360px] flex flex-col gap-8 items-center">
                  {pageStepsComponents
                    .filter((item) => item.pageStep === currentPageStep)
                    .map((pageStepsComponent, index) => {
                      const Component = pageStepsComponent.component;
                      return (
                        <Component
                          key={index}
                          setCurrentPageStep={setCurrentPageStep}
                          token={token}
                          email={email}
                          setCredentials={setCredentials}
                          credentials={credentials}
                        />
                      );
                    })}
                </div>
              )}
              {error && !confirmStatus && (
                <div className="w-full h-full lg:min-h-[50vh] flex items-center justify-center flex-col gap-6 max-w-[400px]">
                  <div className="w-16 h-16 flex items-center justify-center border rounded-full border-error-400">
                    <XCircle className="w-8 h-8 text-error-400" />
                  </div>
                  <div className="flex justify-center items-center flex-col gap-4">
                    <HeadingH2>Link expired</HeadingH2>
                    <Paragraph className="text-center">
                      This link has already been used. To reset your password, return to the login
                      page and select "Forgot Password" to send a new email.
                    </Paragraph>
                  </div>
                  <Button variant={'tertiary'} href={'/login'}>
                    Login
                  </Button>
                </div>
              )}
            </div>
          </Container>
        </Section>
      </DashboardMainSlot>
    </>
  );
};

const SetNewPassword = ({ setCurrentPageStep, token, setCredentials, email }) => {
  return (
    <>
      <div className="flex flex-col gap-6 items-center">
        <FeatureIconSlot icon={KeyIcon} />

        <div className="flex flex-col gap-3">
          <HeadingH1 className="sm:text-3xl sm:leading-[38px] text-center">
            Set new password
          </HeadingH1>
          <Paragraph className="text-center">
            Your new password must be different to
            <br />
            previously used passwords.
          </Paragraph>
        </div>
      </div>
      <div className="w-full">
        <Formik
          onSubmit={async (values, { setSubmitting }) => {
            try {
              setSubmitting(true);
              const response = await ApiService.post('/api/v2/post/resetPassword', {
                token: token,
                password: values.password,
              });
              if (response?.success) {
                setCredentials({
                  email: email,
                  password: values.password,
                });
                setCurrentPageStep(2);
              }
            } catch (e) {
              console.error(e);
            }
            setSubmitting(false);
          }}
          initialValues={{
            password: '',
            confirmPassword: '',
          }}
          validationSchema={Yup.object({
            password: Yup.string()
              .min(
                8,
                `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
              )
              .matches(
                VALIDATION_RULES.passwordWithoutSpecialChar,
                `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
              )
              .required(
                `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
              ),
            confirmPassword: Yup.string()
              .oneOf([Yup.ref('password'), undefined], 'Passwords must match')
              .required('Required'),
          })}
        >
          {({ isSubmitting, errors }) => {
            return (
              <Form>
                <div className="mb-5">
                  <Label htmlFor="password" className="mb-1.5 inline-block leading-5">
                    New password
                  </Label>
                  <div className="relative">
                    <LockUnlock_04 className="absolute top-3.5 left-3 w-5 h-5 text-gray-500 z-10" />
                    <Input
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      showPasswordEye
                      inputClassName={'pr-6 pl-11 py-2.5 h-12 placeholder:text-base text-base'}
                      className="mb-1.5"
                      data-1p-ignore
                    ></Input>
                  </div>
                </div>
                <div>
                  <Label htmlFor="confirmPassword" className="mb-1.5 inline-block leading-5">
                    Confirm new password
                  </Label>
                  <div className="relative">
                    <LockUnlock_04 className="absolute top-3.5 left-3 w-5 h-5 text-gray-500 z-10" />
                    <Input
                      name="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      showPasswordEye
                      className="mb-0"
                      inputClassName={'pr-6 pl-11 py-2.5 h-12 placeholder:text-base text-base'}
                      data-1p-ignore
                    ></Input>
                  </div>
                </div>

                <Button
                  variant={'tertiary'}
                  className="w-full mt-6"
                  type="submit"
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                >
                  Reset password
                </Button>
              </Form>
            );
          }}
        </Formik>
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

const PasswordResetSuccess = ({ credentials }) => {
  const { login } = useAuth();

  const [isSubmitting, setSubmitting] = useState(false);

  const authorizeUser = async () => {
    setSubmitting(true);
    try {
      await login(credentials);
    } catch (e) {
      console.error(e);
    }
    setSubmitting(false);
  };
  return (
    <>
      <div className="flex flex-col gap-6 items-center">
        <div className="w-14 h-14  bg-emerald-100 rounded-[28px] border-8 border-emerald-50 justify-center items-center inline-flex">
          <CheckCircle className="w-7 h-7 relative text-success-600" />
        </div>

        <div className="flex flex-col gap-3">
          <HeadingH1 className="sm:text-3xl sm:leading-[38px] text-center">
            Password reset
          </HeadingH1>
          <Paragraph className="text-center">
            Your password has been successfully reset.
            <br />
            Click below to log in magically.
          </Paragraph>
        </div>
      </div>

      <div className="w-full">
        <Button
          variant={'tertiary'}
          className="w-full"
          onClick={authorizeUser}
          disabled={isSubmitting}
          isLoading={isSubmitting}
        >
          Continue
        </Button>
      </div>
    </>
  );
};
