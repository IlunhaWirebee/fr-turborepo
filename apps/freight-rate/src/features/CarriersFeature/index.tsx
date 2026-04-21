import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import FeaturesHeroImage from '../../../public/assets/images/features-page/features-hero-bg.webp';
import { HeroSection } from '@/components/HeroSection';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { SanityCarrier } from '@/@types/Sanity';
import { TopCarriers } from './TopCarriers';
import { AllCarriers } from './AllCarriers';
import { HowItWorksCarrierSection } from './HowItWorksCarrierSection';
import AdvPlatform from '../../../public/assets/images/adv-platform.webp';
import { BenefitsCarrierSection } from './BenefitsCarrierSection';
import { FAQSection } from '@/components/FAQSection';
import { CarrierContact } from './CarrierContact';
import { ContactUsBannerProps } from '@/@types/Contact';
import { ContactUsBanner } from '@/components/ContactUsBanner';

export function CarriersFeature({ carriersData }: { carriersData: SanityCarrier[] }) {
  return (
    <>
      <PageMetaHead
        title="Platform Carriers | Freight Rate"
        description="View the list of trusted freight carriers we work with at FreightRate.com. Connect with top-rated logistics partners for fast, reliable shipping."
        pagePath="carriers"
        useCanonicalTag
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Carriers', item: 'https://freightrate.com/carriers/' },
          ]}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={FeaturesHeroImage}
        headingText={
          <>
            Freight Rate: <span className="text-yellow-400">Carriers</span>
          </>
        }
        description={
          <>
            FreightRate partners with a wide range of reputable carriers to provide comprehensive
            shipping solutions. Our platform allows you to compare quotes, book shipments, and
            manage your logistics efficiently. Below is a list of our top carriers, each offering
            unique services to meet your freight needs.
          </>
        }
      />
      <TopCarriers allCarriers={carriersData} />
      <AllCarriers allCarriers={carriersData} />
      <HowItWorksCarrierSection
        image={AdvPlatform}
        imageAlt={'How it works image'}
        headingH2={'Get Your Carrier Freight Quote on FreightRate'}
        description={
          'Obtaining a freight quote from Carrier through FreightRate is straightforward. Here’s how:'
        }
        items={[
          {
            title: 'Enter shipping details',
            description:
              'Provide the origin, destination, weight, and dimensions of your shipment.',
          },
          {
            title: 'Compare quotes',
            description: 'Receive competitive quotes from Carrier and other leading carriers.',
          },
          {
            title: 'Book your shipment',
            description: 'Choose the best option and book directly through FreightRate.',
          },
        ]}
      />
      <BenefitsCarrierSection
        headingH3="Benefits of Using FreightRate for Carrier Quotes"
        items={[
          {
            description: 'Simple interface for quick quote requests.',
          },
          {
            description: 'Immediate access to competitive rates.',
          },
          {
            description: 'Collaboration with reputable carriers like XPO.',
          },
          {
            description: 'Tailored solutions to meet diverse logistics needs',
          },
        ]}
      />
      <FAQSection
        faqList={[
          {
            question: 'How do I get a freight quote?',
            answer:
              'Enter your shipping details on FreightRate, compare quotes from various carriers, and book your shipment online.',
          },
          {
            question: 'What information do I need to provide for a quote?',
            answer:
              'You need to provide the origin, destination, weight, and dimensions of your shipment.',
          },
          {
            question: 'How quickly can I get a quote?',
            answer: 'Quotes are generated instantly once you input your shipping details.',
          },
          {
            question: 'Can I track my shipment?',
            answer: 'Yes, FreightRate provides real-time tracking for all shipments.',
          },
          {
            question: 'What should I do if I need to file a claim?',
            answer:
              'Submit all necessary documentation, such as the Bill of Lading and proof of damage, through FreightRate’s claims process for a faster resolution.',
          },
        ]}
      />
      <CarrierContact
        email="info@freightrate.com"
        description="For more details or assistance with your freight quotes, you can contact our customer support:"
        address={
          <>
            19201 Cranwood Pkwy,
            <br />
            Warrensville Heights, OH 44128
          </>
        }
        phone="(216) 820-6400"
      />
      <ContactUsBannerSection />

      <Footer />
    </>
  );
}

export const ContactUsBannerSection = () => {
  const bannerContent: ContactUsBannerProps = {
    heading: (
      <>
        Experience the reliability and efficiency of Carrier by getting your freight quote today on
        FreightRate.
      </>
    ),
    description: (
      <>
        By using FreightRate’s platform and the extensive services of Carrier, you can enhance your
        logistics operations and ensure the safe and timely delivery of your goods.
      </>
    ),
    btnText: 'Get a quote',
    link: '/get-a-quote',
  };
  return <ContactUsBanner {...bannerContent} />;
};
