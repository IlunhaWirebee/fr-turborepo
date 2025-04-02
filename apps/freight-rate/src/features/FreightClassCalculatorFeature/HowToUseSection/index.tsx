import { Button } from '@/components/Shared/Button';
import { Container } from '@/components/Shared/Container';
import { Calculator, ListCheck, Shipping_2 } from '@/components/Shared/Icons';
import { TwoColumnGridWithImage } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { cn } from '@/lib/utils';
import HowToUse from '../../../../public/assets/images/calculator-page/how-to-use-fc.webp';
import { HeadingH2 } from '@/components/Typography/HeadingH2';

export const HowToUseSection = () => {
  const icons = [Shipping_2, Calculator, ListCheck];
  const items = [
    {
      title: 'Enter shipping details',
      description: 'Including weight, dimensions, and freight type.',
    },
    {
      title: 'Use our freight class density calculator',
      description: `to accurately determine your freight's density, which is a key factor in classifying your shipment.`,
    },

    {
      title: 'Receive your freight class instantly',
      description:
        'including specific carrier classifications like the FedEx freight class calculator, UPS freight class calculator, and XPO freight class calculator.',
    },
  ];
  return (
    <Section className="bg-[#F9FAFB]">
      <Container>
        <div>
          <TwoColumnGridWithImage imageUrl={HowToUse} imageAlt={''} reverse={false}>
            <div className="grid gap-[48px]">
              <HeadingH2 className="sm:text-3xl whitespace-pre">
                How to Use the Freight Class Calculator
              </HeadingH2>
              <div className="">
                {items.map((item, index) => {
                  const Component = icons[index];
                  return (
                    <div
                      className={cn('flex gap-4', index <= 1 && 'mb-[48px] md:mb-[48px]')}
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
        </div>
      </Container>
    </Section>
  );
};
