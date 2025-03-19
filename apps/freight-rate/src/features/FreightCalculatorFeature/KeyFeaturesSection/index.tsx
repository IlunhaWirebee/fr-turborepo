import { Container } from '@/components/Shared/Container';
import { TwoColumnGridWithImage } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import KeyFeaturesImage from '../../../../public/assets/images/calculator-page/key-features.webp';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { TextWithCheckIcon } from '@/components/Typography/TextWithCheckIcon';
import { HowItWorksListItem } from '@/components/Shared/HowItWorksListItem';

export const KeyFeaturesSection = () => {
  const items = [
    {
      title: 'Accurate Rates:',
      description:
        'Get real-time estimates with our freight shipping cost calculator based on current freight rates and shipping conditions.',
    },
    {
      title: 'Compare Multiple Options:',
      description:
        'Our freight quote calculator allows you to compare rates from various carriers to find the best deal.',
    },

    {
      title: 'Supports LTL & FTL:',
      description:
        'Whether shipping a full truckload or partial, our LTL freight calculator and FTL calculator ensure accuracy.',
    },
    {
      title: 'No Hidden Fees:',
      description: 'All quotes are transparent, with no hidden freight charges.',
    },
  ];
  return (
    <Section className="sm:py-16">
      <Container>
        <div>
          <TwoColumnGridWithImage
            imageUrl={KeyFeaturesImage}
            imageAlt={'calculate freight rate'}
            reverse={true}
            imageClassName="object-contain xl:min-w-[572px] lg:max-w-[572px] rounded-none"
          >
            <HeadingH2 className="sm:text-3xl mb-8">Key Features</HeadingH2>
            <div className="grid gap-4">
              {items.map((item, index) => {
                return (
                  <TextWithCheckIcon iconClassName="w-6 h-6" className="items-start" key={index}>
                    <HowItWorksListItem type={item.title} mainText={item.description} />
                  </TextWithCheckIcon>
                );
              })}
            </div>
          </TwoColumnGridWithImage>
        </div>
      </Container>
    </Section>
  );
};
