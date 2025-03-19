import { useAuth } from '@/auth';
import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Button } from '@/components/Shared/Button';
import { Container } from '@/components/Shared/Container';
import { LockUnlock_04, Mail } from '@/components/Shared/Icons';
import { Input } from '@/components/Shared/Input';
import { Label } from '@/components/Shared/Label';
import { Section } from '@/components/Shared/Section';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { VALIDATION_RULES } from '@/lib/validations';
import { Form, Formik } from 'formik';
import Head from 'next/head';
import Link from 'next/link';
import * as Yup from 'yup';

export const LoginFeature = () => {
  return (
    <DashboardMainSlot>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <Section>
        <Container>
          <div className="flex flex-col items-center justify-start lg:min-h-[50vh]">
            <div className="w-full max-w-[360px] ">
              <HeadingH1 className="sm:text-3xl sm:leading-[38px] mb-3 text-center">
                Log in to your account
              </HeadingH1>
              <Paragraph className="text-center mb-8">
                Welcome back! Please enter your details.
              </Paragraph>
              <LoginForm />
            </div>
          </div>
        </Container>
      </Section>
    </DashboardMainSlot>
  );
};
export const LoginForm = ({ onSuccess }: { onSuccess?: () => void }) => {
  const { login, createZohoRecordsFromLogin } = useAuth();
  return (
    <Formik
      onSubmit={async (
        values: {
          email: string;
          password: string;
        },
        { setSubmitting, setFieldError },
      ) => {
        setFieldError('password', '');
        setSubmitting(true);

        const { success, error, fieldName } = await login({
          email: values.email.toLowerCase(),
          password: values.password,
        });

        if (!success && fieldName) {
          setFieldError(fieldName, error);
          setSubmitting(false);
          return;
        }

        onSuccess?.();
        createZohoRecordsFromLogin();
        setSubmitting(false);
      }}
      initialValues={{
        email: '',
        password: '',
      }}
      validationSchema={Yup.object({
        email: Yup.string()
          .email('Invalid login')
          .required('Required')
          .matches(VALIDATION_RULES.email, 'Invalid login'),
        password: Yup.string().required('Required'),
      })}
    >
      {({ isSubmitting }) => {
        return (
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
                  inputClassName={'pr-6 pl-11 py-2.5 h-12 placeholder:text-base text-base'}
                ></Input>
              </div>
            </div>
            <div>
              <Label htmlFor="password" className="mb-1.5 inline-block leading-5">
                Password
              </Label>
              <div className="relative">
                <LockUnlock_04 className="absolute top-3.5 left-3 w-5 h-5 text-gray-500 z-10" />
                <Input
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  showPasswordEye
                  inputClassName={'pr-6 pl-11 py-2.5 h-12 placeholder:text-base text-base'}
                ></Input>
              </div>
            </div>
            <div className="flex justify-start my-6">
              <Link
                href="/reset-password"
                className="text-sm text-golden-700 hover:underline font-semibold"
              >
                Forgot password
              </Link>
            </div>
            <Button
              variant={'tertiary'}
              className="w-full"
              type="submit"
              disabled={isSubmitting}
              isLoading={isSubmitting}
            >
              Sign In
            </Button>
            <div className="text-center mt-8">
              <span className="text-sm text-gray-600">Don’t have an account?</span>
              <Link
                href="/sign-up"
                className="text-sm text-golden-700 hover:underline font-semibold inline-block ml-1"
              >
                Sign up
              </Link>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};
