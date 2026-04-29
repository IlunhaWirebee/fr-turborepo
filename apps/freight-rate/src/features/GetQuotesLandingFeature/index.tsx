import { Header } from '@/components/Header';
import { HomeHeroSection } from '@/components/HomeSections/HomeHeroSection';
import { OurBenefitsSection } from '@/components/HomeSections/OurBenefitsSection';
import { AdvancedPlatformSection } from '@/components/HomeSections/AdvancedPlatformSection';
import { CustomerStorySection } from '@/components/HomeSections/CustomerStorySection';
import { HowItWorksSection } from '@/components/HomeSections/HowItWorksSection';
import { GetStartedSection } from '@/components/HomeSections/GetStartedSection';
import { OurCompanySection } from '@/components/HomeSections/OurCompanySection';
import { Footer } from '@/components/Footer';
import { ContentSection } from '@/components/ContentSection';
import Head from 'next/head';
import dynamic from 'next/dynamic';

const OurCustomersSection = dynamic(
  () =>
    import('@/components/HomeSections/OurCustomersSection').then(
      (comp) => comp.OurCustomersSection,
    ),
  {
    loading: () => <p>Loading...</p>,
  },
);
const OurCarrierPartners = dynamic(
  () =>
    import('@/components/HomeSections/OurCarrierPartners').then((comp) => comp.OurCarrierPartners),
  {
    loading: () => <p>Loading...</p>,
  },
);

export default function GetQuotesLandingFeature() {
  return (
    <>
      <Head>
        <title>Effortless Freight Quote Solutions for All Your Shipping Needs</title>
        <meta
          key="description"
          name="description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        />
        <meta
          key="og:title"
          property="og:title"
          content="Effortless Freight Quote Solutions for All Your Shipping Needs"
        />
        <meta
          key="og:description"
          property="og:description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        />
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:url" property="og:url" content="https://freightrate.com" />
        <meta
          key="twitter:title"
          name="twitter:title"
          content="Effortless Freight Quote Solutions for All Your Shipping Needs"
        ></meta>
        <meta
          key="twitter:description"
          name="twitter:description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        ></meta>

        <link key="canonical" rel="canonical" href="https://freightrate.com" />
        <meta key="author" name="author" content="Freight Rate"></meta>
        <meta key="robots" name="robots" content="noindex" />
      </Head>

      <div className="scroll-smooth">
        <Header isFixed isHome hideLinks />
        <HomeHeroSection />
        <OurBenefitsSection />
        <AdvancedPlatformSection />
        <OurCustomersSection />
        <CustomerStorySection hideButton />
        <HowItWorksSection />
        <ContentSection
          infoCardsContent={[
            {
              title: 'FREIGHT QUOTE INSIGHTS',
              heading: 'Empowering Your Decisions with In-Depth Freight Quote Insights',
              description:
                'Dive into the world of freight quotes with our comprehensive insights. Understand market trends, rate fluctuations, and tips to secure the best quotes, ensuring your business stays ahead in logistics planning.',
            },
            {
              title: 'FREIGHT QUOTE CALCULATOR',
              heading: 'Instant Freight Quote Calculator: Your Tool for Smart Shipping',
              description:
                'Get instant, accurate freight quotes with our easy-to-use calculator. Enter your shipment details and let our tool do the rest, providing you with the best rates and options in moments.',
            },
          ]}
        />
        <GetStartedSection />
        <OurCarrierPartners />
        <OurCompanySection />
        <Footer isHome hideLinks />
      </div>
    </>
  );
}
