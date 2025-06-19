import { useAuth } from '@/auth';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Button } from '@/components/Shared/Button';
import { Container } from '@/components/Shared/Container';
import { EmailVerificationSent } from '@/components/Shared/Icons';
import Head from 'next/head';
import { useCallback, useState } from 'react';

export function ConfirmEmailFeature({ email, refreshToken, showResendButton }) {
  const [isUserClickedOnLink, setIsUserClickedOnLink] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const { resendEmailVerification } = useAuth();

  const resendEmail = useCallback(async () => {
    setIsLoading(true);
    resendEmailVerification(email, refreshToken).then(() => {
      setIsSent(true);
      setIsLoading(false);
      setIsUserClickedOnLink(true);
    });
  }, [
    email,
    refreshToken,
    setIsLoading,
    setIsSent,
    setIsUserClickedOnLink,
    resendEmailVerification,
  ]);
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <Header whiteBg />
      <div className="py-28 h-screen flex flex-col justify-center">
        <Container>
          <div className="mx-auto flex flex-col items-center gap-8 justify-center">
            <EmailVerificationSent />
            <h1 className="text-center max-w-3xl sm:text-3xl text-xl font-semibold">
              A confirmation email has been sent. <br />
              Please check your inbox to confirm your account.
            </h1>
            {showResendButton && (
              <Button
                disabled={isUserClickedOnLink || isLoading}
                onClick={resendEmail}
                isLoading={isLoading}
              >
                {isSent ? 'Email sent' : 'Resend confirmation email'}
              </Button>
            )}
          </div>
        </Container>
      </div>
      <Footer />
    </>
  );
}
