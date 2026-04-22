import { Header } from '@/components/Header';
import { HomeHeroSection } from '@/components/HomeSections/HomeHeroSection';
import Head from 'next/head';

export default function StartQuotesLandingFeature() {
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
        <div className="pb-14"></div>
      </div>
    </>
  );
}
