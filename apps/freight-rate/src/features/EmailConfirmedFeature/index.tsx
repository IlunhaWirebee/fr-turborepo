import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@/components/Shared/Container';
import { EmailConfirmed } from '@/components/Shared/EmailConfirmed';
import { Preloader } from '@/components/Shared/Preloader';
import { SignUpTokenUsed } from '@/components/Shared/SignUpTokenUsed';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { serverErrorsConstants } from '@/constants/server';
import { useConfirmEmail } from '@/hooks/useConfirmEmail';
import Head from 'next/head';

export function EmailConfirmedFeature() {
  const { emailConfirmStatus, serverError, refresh_token } = useConfirmEmail();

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
            <EmailConfirmed refresh_token={refresh_token as string} />
          )}
        </Container>
      </div>
      <Footer />
    </>
  );
}
