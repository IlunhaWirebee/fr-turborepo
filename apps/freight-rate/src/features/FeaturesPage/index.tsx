import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import FeaturesHeroImage from '../../../public/assets/images/features-page/features-hero-bg.webp';
import { featuresPageContent } from './Constants';
import { HeroSection } from '@/components/HeroSection';
import { ImageWithContent } from '@/components/Shared/ImageWithContent';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { PromoVideoSection } from '@/components/PromoVideoSection';

export function FeaturesPage() {
  const videoUrl = `https://static.freightrate.com/media/drive-download-20241002T190010Z-001/Video%202%20(45sec)/45sec_Video_Animation_04(Final).mp4`;
  return (
    <>
      <PageMetaHead
        title="Platform Features | Freight Rate"
        description="Discover the powerful features of freightrate.com. From instant freight quotes to tracking tools, streamline your logistics with our innovative solutions!"
        pagePath="features"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Features', item: 'https://freightrate.com/features/' },
          ]}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={FeaturesHeroImage}
        headingText={
          <>
            <span className="text-yellow-400 block">Freight Rate</span>
            Platform Features
          </>
        }
        description={
          <>
            Discover the Cutting-Edge Capabilities
            <span className="block">That Set Our Platform Apart</span>
          </>
        }
      />
      <PromoVideoSection
        videoUrl={videoUrl}
        featureAltDescription="Platform Features - Discover the powerful features of freightrate.com. From instant freight quotes to tracking tools, streamline your logistics with our innovative solutions!"
      />
      <Section>
        <Container>
          <div className="flex flex-col gap-24">
            {featuresPageContent.map((item, index) => {
              return <ImageWithContent key={index} {...item} />;
            })}
          </div>
        </Container>
      </Section>

      <Footer />
    </>
  );
}
