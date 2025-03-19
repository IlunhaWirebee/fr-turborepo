import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@/components/Shared/Container';
import { AlertCircle } from '@/components/Shared/Icons';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { maskEmail } from '@/lib/helpers';

import Head from 'next/head';

export default function CompanyExist({ companyName, adminEmail }) {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <Header whiteBg />
      <div className="py-28 h-screen flex flex-col justify-center">
        <Container>
          <div className="flex items-center justify-center gap-6 flex-col">
            <div className="w-16 h-16 flex items-center justify-center border rounded-full border-warning-400">
              <AlertCircle className="w-8 h-8 text-warning-400 " />
            </div>
            <HeadingH1>Company {companyName} already exists on the Platform.</HeadingH1>
            <Paragraph className="text-xl">
              Please contact {maskEmail(adminEmail)} to get access.
            </Paragraph>
          </div>
        </Container>
      </div>
      <Footer />
    </>
  );
}

export async function getServerSideProps({ query }) {
  const companyName = query?.companyName;
  const adminEmail = query?.adminEmail;

  if (!companyName || !adminEmail) {
    return {
      props: {
        companyName: null,
        adminEmail: null,
      },
    };
  }

  return {
    props: {
      companyName,
      adminEmail,
    },
  };
}
