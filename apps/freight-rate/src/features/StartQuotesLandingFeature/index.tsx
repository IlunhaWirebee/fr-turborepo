import { Header } from '@/components/Header';
import { HomeHeroSection } from '@/components/HomeSections/HomeHeroSection';
import Head from 'next/head';

export default function StartQuotesLandingFeature() {
  return (
    <>
      <Head>
        <title>Effortless Freight Quote Solutions for All Your Shipping Needs</title>
        <meta
          name="description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        />
        <meta
          property="og:title"
          content="Effortless Freight Quote Solutions for All Your Shipping Needs"
        />
        <meta
          property="og:description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://freightrate.com" />
        <meta
          name="twitter:title"
          content="Effortless Freight Quote Solutions for All Your Shipping Needs"
        ></meta>
        <meta
          name="twitter:description"
          content="Effortless Freight Rate Platform: Compare and secure top carrier quotes nationwide instantly for all shipping needs."
        ></meta>

        <link rel="canonical" href="https://freightrate.com" />
        <meta name="author" content="Freight Rate"></meta>
        <meta name="robots" content="noindex" />
      </Head>

      <div className="scroll-smooth">
        <Header isFixed isHome hideLinks />
        <HomeHeroSection />
        <div className="pb-14"></div>
      </div>
    </>
  );
}
