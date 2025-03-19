import { Button } from '@/components/Shared/Button';
import { Container } from '@/components/Shared/Container';
import { CompareQuotes, SaveCareBox } from '@/components/Shared/Icons';
import {
  TwoColumnGridWithImage,
  TwoColumnGridWithSanityImage,
} from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { cn } from '@/lib/utils';
import { MapPin } from 'lucide-react';

interface HowItWorksCarrierSectionProps {
  image: any;
  isSanityImage?: boolean;
  imageAlt: string;
  headingH2: string;
  description: string;
  items: [
    {
      title: string;
      description: string;
    },
    {
      title: string;
      description: string;
    },
    {
      title: string;
      description: string;
    },
  ];
}

export const HowItWorksCarrierSection = ({
  image,
  isSanityImage,
  imageAlt,
  headingH2,
  description,
  items,
}: HowItWorksCarrierSectionProps) => {
  const icons = [MapPin, CompareQuotes, SaveCareBox];
  const GridComponent = isSanityImage ? TwoColumnGridWithSanityImage : TwoColumnGridWithImage;
  return (
    <Section className="bg-[#F9FAFB]">
      <Container>
        <div className="mb-16">
          <Paragraph className="text-[#B38217] font-semibold mb-3">How it works</Paragraph>
          <HeadingH2>{headingH2}</HeadingH2>
          <div className="mt-5">
            <Paragraph className="text-xl leading-[30px]">{description}</Paragraph>
          </div>
        </div>
        <div>
          <GridComponent imageUrl={image} imageAlt={imageAlt} reverse={true}>
            <div className="mb-[72px]">
              {items.map((item, index) => {
                const Component = icons[index];
                return (
                  <div
                    className={cn('flex gap-4', index <= 1 && 'mb-[48px] md:mb-[72px]')}
                    key={index}
                  >
                    <div className="w-14 min-w-14 h-14 relative rounded-2xl bg-[#F3C04C] flex items-center justify-center">
                      <Component className="text-white w-[28px] h-[28px] relative z-[2]" />
                      {index <= 1 && (
                        <div className="absolute w-0.5 h-[102px] left-1/2 -translate-x-1/2 top-full bg-[#F3C04C] z-[1]"></div>
                      )}
                    </div>
                    <div className="max-w-[472px]">
                      <HeadingH3 className="text-left mb-2">{item.title}</HeadingH3>
                      <Paragraph>{item.description}</Paragraph>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <Button
                href={`/get-a-quote`}
                variant={'tertiary'}
                size={'md'}
                className="w-auto leading-6 rounded-lg"
              >
                Get a quote
              </Button>
            </div>
          </GridComponent>
        </div>
      </Container>
    </Section>
  );
};
