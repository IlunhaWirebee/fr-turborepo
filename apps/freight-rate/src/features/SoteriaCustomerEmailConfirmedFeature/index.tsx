import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@/components/Shared/Container';
import { Preloader } from '@/components/Shared/Preloader';
import { HeadingH2 } from '@/components/Typography/HeadingH2';

import { serverErrorsConstants } from '@/constants/server';
import { useConfirmSoteriaUserEmail } from '@/hooks/useConfirmEmail';
import Head from 'next/head';

import { SignUpTokenUsed } from '@/components/Shared/SignUpTokenUsed';
import { useEffect } from 'react';
import { Button } from '@/components/Shared/Button';
import { useAuth } from '@/auth';
import { EmailVerificationVerified } from '@/components/Shared/Icons';
import { useRouter } from 'next/router';

export function SoteriaCustomerEmailConfirmedFeature() {
  const { emailConfirmStatus, serverError, credentials } = useConfirmSoteriaUserEmail();

  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <Header whiteBg />
      <div className="py-28 h-screen flex flex-col justify-center">
        <Container>
          {!emailConfirmStatus && serverError?.errorCode === serverErrorsConstants.serverError && (
            <HeadingH2 className="mx-auto text-center">Server error. Please try later.</HeadingH2>
          )}
          {!emailConfirmStatus && serverError?.errorCode === serverErrorsConstants.linkInvalid && (
            <HeadingH2 className="mx-auto text-center">Invalid link</HeadingH2>
          )}
          {!emailConfirmStatus && serverError?.errorCode === serverErrorsConstants.linkExpired && (
            <SignUpTokenUsed />
          )}
          {!emailConfirmStatus && !serverError.status && (
            <Preloader className="mx-auto text-freight-rate-primary-600 sm:w-[200px] sm:h-[200px] w-[140px] h-[140px] " />
          )}

          {emailConfirmStatus && !serverError.status && (
            <StaffEmailConfirmed credentials={credentials} />
          )}
        </Container>
      </div>
      <Footer />
    </>
  );
}
const StaffEmailConfirmed = ({
  credentials,
}: {
  credentials: { email: string; password: string };
}) => {
  const { login } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!credentials) {
      return;
    }
    setTimeout(loginStaff, 2500);
  }, [credentials]);

  const loginStaff = async () => {
    if (!credentials) {
      return;
    }
    await login(credentials);
    router.push('/dashboard/profile/');
  };
  return (
    <div className="mx-auto flex flex-col items-center gap-8 justify-center">
      <EmailVerificationVerified />
      <h1 className="text-center max-w-4xl sm:text-3xl text-xl font-semibold">
        Your email has been successfully verified
      </h1>
      <Button
        variant={'tertiary'}
        size={'md'}
        onClick={loginStaff}
        className="lg:text-white text-gray-900 text-base font-semibold px-[18px] leading-normal bg-yellow-400 rounded-lg shadow border border-yellow-400"
      >
        Login
      </Button>
    </div>
  );
};
