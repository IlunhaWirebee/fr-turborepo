import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import HeroImage from '../../../public/assets/images/calculator-page/calculator-hero.webp';
import CalcCost from '../../../public/assets/images/calculator-page/calc-cost.webp';
import { HeroSection } from '@/components/HeroSection';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { BenefitsSection } from './BenefitsSection';
import { FAQSection } from '@/components/FAQSection';
import { ContactUsBannerProps } from '@/@types/Contact';
import { ContactUsBanner } from '@/components/ContactUsBanner';
import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { TwoColumnGridWithImage } from '@/components/Shared/ImageWithContent';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { HowToUseSection } from '@/features/FreightCalculatorFeature/HowToUseSection';
import { KeyFeaturesSection } from '@/features/FreightCalculatorFeature/KeyFeaturesSection';
import { WhyChoose } from '@/features/FreightCalculatorFeature/WhyChoose';
import { TypesTabs } from '@/features/FreightCalculatorFeature/TypesTabs';
import { PromoVideoSection } from '@/components/PromoVideoSection';
import {
  howToSchemaLd,
  softwareApplicationLd,
} from '@/features/FreightCalculatorFeature/constants';

export function FreightCalculatorFeature() {
  return (
    <>
      <PageMetaHead
        title="Freight Rate Calculator - Freight Shipping Estimate | Freight Rate"
        description="Use freightrate.com's freight rate calculator to get accurate shipping quotes. Calculate your freight costs quickly and streamline your logistics."
        pagePath="freight-calculator"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Freight Calculator', item: 'https://freightrate.com/freight-calculator/' },
          ]}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationLd) }}
        ></script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchemaLd) }}
        ></script>
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={HeroImage}
        headingText={
          <>
            Freight <span className="text-yellow-400">Calculator</span>
          </>
        }
        description={<>Get Accurate Freight Shipping Costs</>}
        withBgOverlay
        imageClassName="w-full object-cover left-0 transform -translate-x-0 lg:-translate-x-[67%] lg:lg:-translate-x-1/2 lg:left-1/2"
        showFeatures={false}
      />
      <PromoVideoSection featureAltDescription="Freight Calculator - Get accurate freight shipping costs with our easy-to-use calculator." />
      <Section className="sm:py-16">
        <Container>
          <TwoColumnGridWithImage
            imageUrl={CalcCost}
            imageAlt="Instantly Calculate Your Freight Shipping Costs"
            reverse
            imageClassName="object-contain xl:min-w-[572px] lg:max-w-[572px] rounded-none"
          >
            <div>
              <HeadingH2 className="mb-8 sm:text-3xl leading-[38px]">
                Instantly Calculate Your Freight Shipping Costs
              </HeadingH2>
              <Paragraph>
                Our freight calculator provides accurate shipping cost estimates for LTL, FTL, and
                other freight services. Whether you’re shipping locally or internationally, use our
                easy-to-use freight cost calculator to find the best rates for your needs.
                Calculate, compare, and save on shipping today!
              </Paragraph>
            </div>
          </TwoColumnGridWithImage>
        </Container>
      </Section>

      <HowToUseSection imageAlt="freight calculation" />
      <KeyFeaturesSection />
      <WhyChoose />
      <TypesTabs />
      <BenefitsSection />
      <FAQSection
        faqList={[
          {
            question: 'How accurate is the freight calculator?',
            answer:
              'Our freight costs calculator uses real-time data from leading carriers to provide the most accurate estimates.',
          },
          {
            question: 'Can I use the calculator for international shipments?',
            answer:
              'Yes, our freight shipping cost calculator covers both domestic and international shipments, including import/export logistics.',
          },
          {
            question: 'Is the freight calculator free to use?',
            answer:
              'Yes! Our freight calculator free is available for anyone looking to estimate their shipping costs quickly and easily.',
          },
          {
            question: 'What information do I need for the freight rate calculator?',
            answer:
              'You’ll need basic shipment information like origin, destination, weight, dimensions, and freight class.',
          },
        ]}
      />

      <ContactUsBannerSection />

      <Footer />
    </>
  );
}

export const ContactUsBannerSection = () => {
  const bannerContent: ContactUsBannerProps = {
    heading: <>Get Started Now</>,
    description: (
      <>
        Try our freight calculator today and start saving on your next shipment! Whether you need an
        LTL freight calculator, freight shipping quote calculator, or a truck freight calculator, we
        provide the tools you need to simplify your logistics.
      </>
    ),
    btnText: 'Get started',
    link: '/get-a-quote',
  };
  return <ContactUsBanner {...bannerContent} />;
};
