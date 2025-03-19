import { Container } from '@/components/Shared/Container';
import { TwoColumnGridWithImage } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import KeyFeaturesImage from '../../../../public/assets/images/calculator-page/why-fc-matters.webp';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';

export const WhyMatterSection = () => {
  return (
    <Section className="sm:py-16">
      <Container>
        <div>
          <TwoColumnGridWithImage
            imageUrl={KeyFeaturesImage}
            imageAlt={'class freight calculator'}
            reverse={true}
            imageClassName="object-contain xl:min-w-[572px] lg:max-w-[572px] rounded-none"
          >
            <div className="max-w-[492px]">
              <HeadingH2 className="sm:text-3xl mb-8">Why Freight Classification Matters</HeadingH2>
              <Paragraph>
                Freight class, based on the NMFC (National Motor Freight Classification) system,
                affects your shipping rates and ensures your goods are handled properly. Accurate
                classification avoids penalties, unexpected fees, or delays. By calculating the
                correct class, you protect your shipments and save on costs.
              </Paragraph>
            </div>
          </TwoColumnGridWithImage>
        </div>
      </Container>
    </Section>
  );
};
