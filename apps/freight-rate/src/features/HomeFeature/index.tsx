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
import { PromoVideoSection } from '@/components/PromoVideoSection';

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
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Freight Rate',
  url: 'https://freightrate.com/',
  logo: 'https://freightrate.com/_next/static/media/FreightRate_logo_black.881ceea3.svg',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+1 216-820-6400',
    email: 'info@freightrate.com',
    contactType: 'customer service',
    areaServed: 'US',
    availableLanguage: 'en',
  },
  sameAs: [
    'https://www.facebook.com/FreightRatecom',
    'https://x.com/FreightRatecom',
    'https://www.youtube.com/channel/UChoewRb4jmKFkxY4kHSmAog',
    'https://www.linkedin.com/company/freightratecom',
  ],
};

export default function HomeFeature() {
  return (
    <>
      <Head>
        <title>Freight Quote - Instant Shipping Freight Quotes | Freight Rate</title>
        <meta
          key="description"
          name="description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        />
        <meta
          key="og:title"
          property="og:title"
          content="Freight Quote - Instant Shipping Freight Quotes | Freight Rate"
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
          content="Freight Quote - Instant Shipping Freight Quotes | Freight Rate"
        ></meta>
        <meta
          key="twitter:description"
          name="twitter:description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        ></meta>

        <link key="canonical" rel="canonical" href="https://freightrate.com" />
        <meta key="author" name="author" content="Freight Rate"></meta>
        <meta key="og:image" property="og:image" content="/assets/images/ogimage.webp" />
        <meta key="twitter:image" name="twitter:image" content="/assets/images/ogimage.webp"></meta>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <div className="scroll-smooth">
        <Header isFixed isHome />
        <HomeHeroSection />
        <PromoVideoSection
          featureAltDescription="Effortless Freight Quote Solutions for All Your
          Shipping Needs - Instantly Compare and Secure the Best Freight Quotes from Top Carriers Nationwide"
        />
        <OurBenefitsSection />
        <AdvancedPlatformSection />
        <OurCustomersSection />
        <CustomerStorySection />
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
        <Footer isHome />
      </div>
    </>
  );
}
