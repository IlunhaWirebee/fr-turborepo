import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Button } from '@/components/Shared/Button';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import Head from 'next/head';

export default function Custom404() {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <div className="flex flex-col justify-between min-h-[100vh]">
        <Header whiteBg />
        <Section>
          <Container>
            <div className="h-[30vh] flex items-center justify-center gap-5 text-center flex-col max-w-sm mx-auto">
              <div>
                <HeadingH1>Ooops....</HeadingH1>
                <HeadingH1>Page Not Found</HeadingH1>
              </div>

              <Paragraph>
                The page you are looking for doesn't exist or an other error occurred, go back to
                home page
              </Paragraph>
              <Button variant={'tertiary'} href={'/'} className="mt-6">
                Go Back
              </Button>
            </div>
          </Container>
        </Section>

        <Footer />
      </div>
    </>
  );
}
