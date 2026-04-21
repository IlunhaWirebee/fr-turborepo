import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';

import { Container } from '@/components/Shared/Container';
import { ImageWithContent } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import CaseStudyHeroImage from '../../../public/assets/images/case-study-page/cs-hero-bg.webp';
import { HeroSection } from '@/components/HeroSection';
import { caseStudiesContent } from './Constants';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';

export function CaseStudiesFeature() {
  return (
    <>
      <PageMetaHead
        title="Case Studies | Freight Rate"
        description="Discover how businesses revolutionize logistics with Freight Rate: Real case studies of transformation."
        pagePath="case-studies"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Case Studies', item: 'https://freightrate.com/case-studies/' },
          ]}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={CaseStudyHeroImage}
        headingText={
          <>
            <span className="block">Case Studies: Transforming</span> {''}Logistics with{' '}
            <span className="text-yellow-400">Freight Rate</span>
          </>
        }
        description={
          <>
            Explore How Our Platform Empowers Businesses Across Industries{' '}
            <span className="block">
              with Customized, Efficient, and Cost-Effective Shipping Solutions
            </span>
          </>
        }
      />
      <Section>
        <Container>
          <div className="flex flex-col gap-24">
            {caseStudiesContent.map((caseStudy, index) => {
              return <ImageWithContent key={index} {...caseStudy} />;
            })}
          </div>
        </Container>
      </Section>

      <Footer />
    </>
  );
}
