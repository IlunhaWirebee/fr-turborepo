import { Button } from '@/components/Shared/Button';
import { Container } from '@/components/Shared/Container';
import { ListCheck, SaveCareBox, Shipping_2 } from '@/components/Shared/Icons';
import { TwoColumnGridWithImage } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { cn } from '@/lib/utils';
import HowToUse from '../../../../public/assets/images/calculator-page/how-to-use.webp';
import { HeadingH2 } from '@/components/Typography/HeadingH2';

export const HowToUseSection = ({ imageAlt }: { imageAlt: string }) => {
  const icons = [Shipping_2, ListCheck, SaveCareBox];
  const items = [
    {
      title: 'Enter shipping details',
      description: 'Include your origin, destination, weight, and dimensions.',
    },
    {
      title: 'Select Freight Type',
      description: 'Choose between LTL, FTL, or other freight options.',
    },

    {
      title: 'Book your shipment',
      description: 'Choose the best option and book your freight online.',
    },
  ];
  return (
    <Section className="bg-[#F9FAFB]">
      <Container>
        <TwoColumnGridWithImage
          imageUrl={HowToUse}
          imageAlt={imageAlt}
          imageClassName="shadow-sm"
          reverse={false}
        >
          <div className="grid gap-[72px]">
            <HeadingH2 className="sm:text-3xl">How to Use the Freight Calculator</HeadingH2>
            <div>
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
                Get started
              </Button>
            </div>
          </div>
        </TwoColumnGridWithImage>
      </Container>
    </Section>
  );
};
