import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Container } from '@/components/Shared/Container';
import { ImageWithContent, TwoColumnGridWithImage } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { HowServiceWorksSection } from '@/components/Services/HowServiceWorksSection';
import { Blockquote } from '@/components/Typography/Blockquote';
import { IconWithNameAndTextInfoProps } from '@/@types/Contact';
import { ServicesBenefitItem } from '@/components/Services/ServicesBenefitItem';
import { servicesItemsContent } from './Constants';
import { FAQSection } from '@/components/FAQSection';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import LtlHeroImg from '../../../public/assets/images/ltl-page/ltl-hero-bg.webp';
import Ltl_section_1 from '../../../public/assets/images/ltl-page/ltl_section_1.webp';
import Ltl_section_2 from '../../../public/assets/images/ltl-page/ltl_section_2.webp';
import { CurrencyDollarCircle, HomeSmile, Shuffle } from '@/components/Shared/Icons';
import { PromoVideoSection } from '@/components/PromoVideoSection';

export function LTLFreightFeature() {
  return (
    <>
      <PageMetaHead
        title="LTL Freight Quote - Get LTL Shipping Quote | Freight Rate"
        description="Get the best LTL freight quotes with our optimized solutions, ensuring superior service and shipping efficiency."
        pagePath="ltl-freight"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'LTL Freight', item: 'https://freightrate.com/ltl-freight/' },
          ]}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={LtlHeroImg}
        headingText={
          <>
            Optimized LTL <span className="text-yellow-400">Freight Solutions</span>: Superior
            Quotes, Unmatched Service
          </>
        }
        description={'Unrivaled LTL Freight Quote Platform'}
        headingTextClassName="xl:pr-[22rem] lg:pr-[19rem]"
      />
      <PromoVideoSection featureAltDescription="LTL Freight Quote - Get the best LTL freight quotes with our optimized solutions, ensuring superior service and shipping efficiency" />
      <Section>
        <Container>
          <TwoColumnGridWithImage
            imageUrl={Ltl_section_1}
            imageAlt="Fast and Accurate Quotes"
            reverse
          >
            <div className="mb-8">
              <HeadingH2 className="mb-10">Fast and Accurate Quotes</HeadingH2>
              <Paragraph className="mb-6">
                Discover how our platform surpasses others in providing swift and precise LTL
                freight quotes, leveraging advanced technology for the best rates.
              </Paragraph>
              <Paragraph>
                Comprehensive Carrier Network: Access an extensive network of LTL carriers,
                handpicked for reliability and cost-effectiveness, setting us apart from
                competitors.
              </Paragraph>
            </div>
            <Blockquote>
              <div className="text-base font-bold text-gray-600 mb-2">
                LTL (Less Than Truckload) Freight
              </div>
              <Paragraph className="mb-6">
                is a shipping method designed for transporting smaller freight loads. This option is
                ideal for businesses and individuals who need to ship goods that don't require the
                full space of a truck.
              </Paragraph>
              <Paragraph>
                LTL freight offers a cost-effective and efficient way to transport goods by sharing
                the truck space with other shipments. This method is particularly beneficial for
                small to medium-sized businesses or individual shippers with cargo weighing less
                than 15,000 pounds.
              </Paragraph>
            </Blockquote>
          </TwoColumnGridWithImage>
        </Container>
      </Section>
      <HowServiceWorksSection
        sectionClassName="bg-gray-50"
        bannerImage={Ltl_section_2}
        heading="How LTL Freight Works"
        firstParagraphText="In LTL shipping, multiple shippers share the space of a single truck. Unlike full
                truckload shipments, LTL allows for the transportation of smaller volumes of
                freight."
        secondParagraphText="This method involves the consolidation of various shipments headed in the same
                direction, optimizing both cost and space utilization. Goods are typically
                palletized or crated for safe and efficient handling during transit."
      />
      <ServicesBenefitsSection />
      <ServicesItemsSection />
      <FAQSection
        faqList={[
          {
            question: 'Cost Factors',
            answer: 'LTL rates depend on the freight class, dimensions, weight, and distance.',
          },
          {
            question: 'Size Limitations',
            answer:
              'Standard size limitations apply, and oversized shipments may require special arrangements.',
          },
          {
            question: 'Preparing for Shipping',
            answer:
              'Proper packaging and labeling are crucial for LTL shipments to minimize the risk of damage.',
          },
        ]}
      />
      <Footer />
    </>
  );
}

const ServicesBenefitsSection = () => {
  const benefits: IconWithNameAndTextInfoProps[] = [
    {
      icon: CurrencyDollarCircle,
      name: 'Cost-Effective',
      description:
        'By sharing truck space, shippers pay only for the space their cargo occupies, leading to significant cost savings.',
    },
    {
      icon: HomeSmile,
      name: 'Suitability for Small Businesses',
      description:
        "It's an ideal solution for businesses with smaller freight loads, providing them access to a professional shipping method without the need for large-scale logistics.",
    },
    {
      icon: Shuffle,
      name: 'Flexibility',
      description:
        'LTL shipping is adaptable to various shipment sizes and requirements, making it a versatile option for diverse shipping needs.',
    },
  ];
  return (
    <Section className="pb-0">
      <Container>
        <div className="flex flex-col gap-16">
          <div className="flex flex-col items-center justify-center gap-5 text-center">
            <HeadingH2>Benefits of Choosing LTL Freight</HeadingH2>
            <Paragraph className="text-xl">LTL Freight offers several advantages</Paragraph>
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <ServicesBenefitItem {...benefit} key={index} />
            ))}
          </div>
        </div>
        <div className="mt-[95px] w-full h-px bg-gray-200"></div>
      </Container>
    </Section>
  );
};
const ServicesItemsSection = () => {
  return (
    <Section>
      <Container>
        <div className="flex flex-col gap-24">
          {servicesItemsContent.map((caseStudy, index) => {
            return <ImageWithContent key={index} {...caseStudy} />;
          })}
        </div>
      </Container>
    </Section>
  );
};
