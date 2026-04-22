import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import Classification from '../../../public/assets/images/calculator-page/freight-classifications.webp';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { FAQSection } from '@/components/FAQSection';
import { ContactUsBannerProps } from '@/@types/Contact';
import { ContactUsBanner } from '@/components/ContactUsBanner';
import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { TwoColumnGridWithImage } from '@/components/Shared/ImageWithContent';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { HowToUseSection } from '@/features/FreightCalculatorFeature/HowToUseSection';
import { WhyMatterSection } from '@/features/FreightClassCalculatorFeature/WhyMatterSection';
import { FreightClassFeatures } from '@/features/FreightClassCalculatorFeature/FreightClassFeatures';
import { FreightClassCalculatorHeroSection } from '@/features/FreightClassCalculatorFeature/HeroSection';
import { WhyChoose } from '@/features/FreightClassCalculatorFeature/BenefitsSection';
import { PromoVideoSection } from '@/components/PromoVideoSection';
import { howToSchemaLd } from '@/features/FreightCalculatorFeature/constants';

export function FreightClassCalculatorFeature() {
  return (
    <>
      <PageMetaHead
        title="Freight Class Calculator - Freight Class Estimator | Freight Rate"
        description="Calculate freight class quickly and accurately with freightrate.com. Use our freight class calculator to simplify shipping and ensure cost-effective logistics."
        pagePath="freight-class-calculator"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            {
              name: 'Freight Class Calculator',
              item: 'https://freightrate.com/freight-class-calculator/',
            },
          ]}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchemaLd) }}
        ></script>
      </PageMetaHead>
      <Header isFixed />
      <FreightClassCalculatorHeroSection />

      <PromoVideoSection featureAltDescription="Freight Class Calculator - Learn how to accurately classify your shipments with our easy-to-use tool." />

      <Section className="sm:py-16">
        <Container>
          <TwoColumnGridWithImage
            imageUrl={Classification}
            imageAlt="Instantly Calculate Your Freight Shipping Costs"
            reverse
            imageClassName="object-contain xl:min-w-[572px] lg:max-w-[572px] rounded-none"
          >
            <div>
              <HeadingH2 className="mb-8 sm:text-3xl leading-[38px]">
                Freight classification is crucial
              </HeadingH2>
              <Paragraph>
                for determining shipping costs and ensuring efficient logistics. Our freight class
                calculator helps you identify the correct freight class for your shipments,
                including LTL, multiple pallets, and NMFC classifications. Whether you need to ship
                with FedEx, UPS, XPO, or other carriers, our tool ensures accurate calculations for
                every carrier and shipment type.
              </Paragraph>
            </div>
          </TwoColumnGridWithImage>
        </Container>
      </Section>

      <HowToUseSection imageAlt="freight quote class calculator" />
      <WhyMatterSection />
      <FreightClassFeatures />

      <WhyChoose />
      <FAQSection
        heading="FAQs About Freight Class Calculator"
        faqList={[
          {
            question: 'What is Freight Class?',
            answer:
              'Freight class is a standardized system used to classify shipments based on factors like density, stowability, handling, and liability.',
          },
          {
            question: 'How Do I Calculate Freight Class for Multiple Pallets?',
            answer:
              'Our multiple pallet freight class calculator ensures that bulk shipments are classified correctly by inputting each pallet’s dimensions and weight.',
          },
          {
            question: 'Can I Use the Freight Class Calculator for Free? ',
            answer:
              'Yes! Our free freight class calculator provides instant results with no sign-up required.',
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
    heading: <>Get Started with Our Freight Class Calculator</>,
    description: (
      <>
        Ready to simplify your shipping? Use our freight class calculator to get accurate
        classifications for LTL, FTL, and multiple pallet shipments. No matter your carrier,
        including FedEx, UPS, XPO, Saia, or Old Dominion, FreightRate has you covered.
      </>
    ),
    btnText: 'Get started',
    link: '/get-a-quote',
  };
  return <ContactUsBanner {...bannerContent} />;
};
