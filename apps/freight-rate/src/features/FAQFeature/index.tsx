import { FAQSectionProps } from '@/@types/FAQ';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Link, Element } from 'react-scroll';
import { faqPageSchemaLd, faqSections } from './Constant';
import CTABannerImage from '../../../public/assets/images/faq-img.webp';
import FAQHeroImage from '../../../public/assets/images/faq-hero-bg.webp';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Button } from '@/components/Shared/Button';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';

export function FAQFeature() {
  return (
    <>
      <PageMetaHead
        title="FAQ | Freight Rate"
        description="Navigate freight shipping with ease: Get all your questions answered in the Freight Rate FAQ section."
        pagePath="faq"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchemaLd) }}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={FAQHeroImage}
        headingText={
          <>
            <span className="text-yellow-400">Freight Rate</span> FAQs:{' '}
            <span className="block">Answers to Your Common Questions</span>
          </>
        }
        description={
          <>
            We've compiled a list of frequently asked questions to help you navigate{' '}
            <span className="block">our services at Freight Rate with ease.</span>
          </>
        }
      />

      <Section className="pb-0">
        <Container>
          <div className="lg:grid lg:grid-cols-[280px_1fr] gap-16 max-w-[1112px] mx-auto">
            <div className="relative h-full hidden lg:block">
              <div className="sticky top-16 border-t border-gray-200 pt-8">
                <div className="text-gray-900 text-lg font-bold mb-4">FAQ's categories</div>
                <div className="flex flex-col gap-3 text-gray-600">
                  {faqSections.map((faqSection) => {
                    return (
                      <Link
                        key={faqSection.id}
                        to={faqSection.id}
                        spy={true}
                        smooth={true}
                        offset={-80}
                        duration={500}
                        activeClass="text-golden-500"
                        className={cn('cursor-pointer hover:text-golden-500 font-semibold')}
                      >
                        {faqSection.heading}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              {faqSections.map((faqSection) => {
                return (
                  <FAQSection
                    key={faqSection.id}
                    heading={faqSection.heading}
                    id={faqSection.id}
                    faqList={faqSection.faqList}
                  />
                );
              })}
            </div>
          </div>
        </Container>
      </Section>
      <CTABanner
        heading={'Got More Questions?'}
        description={
          'If you have any more questions or need personalized assistance, please don’t hesitate to contact us. At Freight Rate, we’re committed to making your shipping experience as smooth and efficient as possible.'
        }
      />

      <Footer />
    </>
  );
}

const FAQSection = ({ heading, id, faqList }: FAQSectionProps) => {
  return (
    <Element name={id} className="mb-20 last:mb-0">
      <HeadingH2 className="sm:text-3xl sm:leading-[38px] text-2xl mb-10">{heading}</HeadingH2>
      <div className="flex flex-col gap-6">
        {faqList.map((faq, index) => {
          return (
            <div className="pb-8 border-b border-gray-200 last:pb-0 last:border-none">
              <div className="flex-col justify-start items-start gap-2 flex">
                <div className="self-stretch text-gray-900 text-lg font-medium leading-7">
                  {faq.question}
                </div>
                <Paragraph className="text-gray-600">{faq.answer}</Paragraph>
              </div>
            </div>
          );
        })}
      </div>
    </Element>
  );
};

const CTABanner = ({ heading, description }) => {
  return (
    <Section>
      <Container>
        <div className="bg-gray-50 rounded-3xl justify-start items-center inline-flex overflow-hidden lg:flex-row flex-col lg:p-0 sm:p-10 lg:gap-0 sm:gap-10 gap-7 p-7">
          <div className="lg:grow lg:shrink lg:basis-0 lg:px-16 lg:py-5 flex-col justify-center items-start gap-10 inline-flex">
            <div className="flex-col justify-start items-start gap-5 flex">
              <HeadingH2 className="text-left">{heading}</HeadingH2>
              <Paragraph className="text-gray-600">{description}</Paragraph>
            </div>

            <Button variant={'tertiary'} href="/contact" size={'md'}>
              Contact us
            </Button>
          </div>
          <div className="lg:w-[480px] lg:h-full w-full h-[50vw] relative">
            <Image
              placeholder="blur"
              className="w-full h-full object-cover  lg:rounded-none  rounded-3xl"
              src={CTABannerImage}
              alt="CTA_banner_Image"
            />
          </div>
        </div>
      </Container>
    </Section>
  );
};
