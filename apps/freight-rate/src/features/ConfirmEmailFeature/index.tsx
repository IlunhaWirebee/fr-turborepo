import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@/components/Shared/Container';
import { EmailVerificationSent } from '@/components/Shared/Icons';
import Head from 'next/head';

export function ConfirmEmailFeature() {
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
            <h1 className="text-center max-w-4xl sm:text-3xl text-xl font-semibold">
              Please check your email as you will shortly receive a confirmation link to confirm
              your account and access the Freight platform
            </h1>
          </div>
        </Container>
      </div>
      <Footer />
    </>
  );
}
