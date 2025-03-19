import { SanityCarrierServices } from '@/@types/Sanity';
import { SanityImage } from '@/components/Shared/SanityImage';
import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { FeatureIconWrapper } from '@/components/Shared/FeatureIconWrapper';
import { Paragraph } from '@/components/Typography/Paragraph';

interface KeyServicesSectionProps {
  h3: string;
  items: SanityCarrierServices[];
}

export const KeyServicesSection = ({ h3, items }: KeyServicesSectionProps) => {
  return (
    <>
      <Section>
        <Container>
          <HeadingH3 className="text-3xl mb-10">{h3}</HeadingH3>
          <div className="flex flex-wrap gap-6 justify-center">
            {items.map((item, index) => (
              <div
                key={index}
                className="px-6 py-8 flex flex-col items-center justify-center gap-5 bg-gray-50 rounded-2xl max-w-[388px] w-full"
              >
                <FeatureIconWrapper>
                  <SanityImage
                    asset={item.icon}
                    alt={item.title}
                    className="w-6 h-6"
                    priority={true}
                  />
                </FeatureIconWrapper>

                <div className="text-center">
                  <Paragraph className="text-xl leading-[30px] font-semibold mb-2 text-gray-900">
                    {item.title}
                  </Paragraph>
                  <Paragraph className="text-[#475467]">{item.description}</Paragraph>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
};
