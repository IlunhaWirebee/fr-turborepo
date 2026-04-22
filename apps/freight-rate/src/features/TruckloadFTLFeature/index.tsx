import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Container } from '@/components/Shared/Container';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { ImageWithContent } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { HowServiceWorksSection } from '@/components/Services/HowServiceWorksSection';
import { IconWithNameAndTextInfoProps } from '@/@types/Contact';
import { ServicesBenefitItem } from '@/components/Services/ServicesBenefitItem';
import { servicesItemsContent } from './Constants';
import { FAQSection } from '@/components/FAQSection';
import FtlHeroImg from '../../../public/assets/images/ftl-hero.webp';
import RevolLogosticImg from '../../../public/assets/images/revol-logostic.webp';
import { VerticalCartItem } from '@/components/Shared/VerticalCartItem';
import { HorizontalLineWithContainer } from '@/components/Shared/HorizontalLine';
import { Scale } from 'lucide-react';
import {
  MarkerPin_05,
  MessageTextSquare,
  ReceiptCheck,
  ShieldTick,
  Truck,
} from '@/components/Shared/Icons';
import { PromoVideoSection } from '@/components/PromoVideoSection';

export function TruckloadFTLFeature() {
  return (
    <>
      <PageMetaHead
        title="Truckload Freight Quote - Get FTL Shipping Quote | Freight Rate"
        description="Enhance your shipping strategy with our Truckload Freight Quote, offering efficient, reliable, and flexible services."
        pagePath="truckload-ftl"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Truckload FTL', item: 'https://freightrate.com/truckload-ftl/' },
          ]}
        />
      </PageMetaHead>

      <Header isFixed />
      <HeroSection
        heroBgImage={FtlHeroImg}
        headingText={
          <>
            Truckload<span className="text-yellow-400"> Freight Quote</span>: Efficiency,
            Reliability, and Flexibility for Your Business
          </>
        }
        description={'Expert Truckload Freight Services'}
        headingTextClassName="xl:pr-[15rem] lg:pr-[12rem]"
      />
      <PromoVideoSection featureAltDescription="Truckload Freight Quote - Enhance your shipping strategy with our Truckload Freight Quote, offering efficient, reliable, and flexible services." />
      <HowServiceWorksSection
        heading="Revolutionize Your Logistics"
        bannerImage={RevolLogosticImg}
        firstParagraphText={
          <>
            <strong>Industry-Leading Freight Quotes:</strong> Utilize our sophisticated platform for
            rapid, accurate FTL (Full Truckload) freight quotes, ensuring you receive the best rates
            available.
          </>
        }
        secondParagraphText={
          <>
            <strong>Expansive Carrier Network:</strong> Our extensive network includes top-rated FTL
            carriers nationwide, providing reliable and efficient transportation tailored to your
            freight needs.
          </>
        }
      />
      <AdvantagesSection />
      <HorizontalLineWithContainer />
      <ServicesItemsSection />
      <ServicesBenefitsSection />
      <FAQSection
        faqList={[
          {
            question: 'Determining Truckload Freight Costs',
            answer:
              'Understand the factors influencing truckload rates, including distance, load type, and carrier specifications.',
          },
          {
            question: 'Maximizing Truck Capacity',
            answer: 'Guidelines on optimizing space and weight in your truckload shipments.',
          },
          {
            question: 'Shipping Preparation Best Practices',
            answer:
              'Essential tips for preparing your truckload freight, ensuring safety and compliance.',
          },
        ]}
      />
      <Footer />
    </>
  );
}
const AdvantagesSection = () => {
  const advantagesItems: IconWithNameAndTextInfoProps[] = [
    {
      icon: MarkerPin_05,
      name: 'Direct, Non-Stop Shipping',
      description:
        'FTL offers the fastest point-to-point service, with no additional stops or transfers, ideal for time-sensitive shipments.',
    },
    {
      icon: Truck,
      name: 'Dedicated Capacity',
      description:
        'Gain exclusive use of a truck, providing the security and space needed for large or specialized shipments.',
    },
    {
      icon: ShieldTick,
      name: 'Enhanced Load Safety',
      description:
        'Minimized handling and dedicated space reduce the risk of damage, ensuring the integrity of your freight throughout transit.',
    },
  ];

  return (
    <Section className="xl:pt-24 sm:pt-8 pt-6">
      <Container>
        <div className="grid lg:grid-cols-2 gap-16 max-w-[1112px] mx-auto">
          <div>
            <HeadingH2 className="mb-10 text-left sm:text-3xl">
              Advantages <span className="block">of Full Truckload Freight </span>
            </HeadingH2>
            <Paragraph className="max-w-md">
              Efficiency, Security, and Speed – Unleashing
              <span className="sm:block">the Full Potential of Full Truckload</span>
              Freight for Your Cargo Confidence.
            </Paragraph>
          </div>
          <div className="grid gap-8">
            {advantagesItems.map((advantagesItem, index) => (
              <VerticalCartItem {...advantagesItem} key={index} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
};

const ServicesBenefitsSection = () => {
  const benefits: IconWithNameAndTextInfoProps[] = [
    {
      icon: Scale,
      name: (
        <>
          Competitive Rates <br />
          and Quality Service
        </>
      ),
      description:
        'Access to a broad range of carriers ensures cost-effective and high-quality shipping solutions.',
    },
    {
      icon: ReceiptCheck,
      name: (
        <>
          Customized Solutions <br />
          for Every Shipment
        </>
      ),
      description: 'Tailored services meet your specific truckload shipping requirements.',
    },
    {
      icon: MessageTextSquare,
      name: (
        <>
          Expert Support <br />
          and Guidance
        </>
      ),
      description:
        'Our dedicated team of specialists provides unrivaled support and advice, ensuring a smooth shipping experience.',
    },
  ];
  return (
    <Section>
      <Container>
        <div className="flex flex-col gap-16">
          <div className="flex flex-col items-center justify-center gap-5 text-center">
            <HeadingH2>
              Our Truckload Freight <span className="sm:block">services are distinguished by</span>
            </HeadingH2>
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            {benefits.map((benefit, key) => (
              <ServicesBenefitItem {...benefit} key={key} />
            ))}
          </div>
        </div>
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
