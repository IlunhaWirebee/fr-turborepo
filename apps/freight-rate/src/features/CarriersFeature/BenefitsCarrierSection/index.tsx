import { Container } from '@/components/Shared/Container';
import { DeliveryIcon, HeartHand, LikeHand, TimeFast } from '@/components/Shared/Icons';
import { Section } from '@/components/Shared/Section';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { ReactNode } from 'react';

interface BenefitsCarrierSectionProps {
  headingH3: string;
  items: [
    {
      description: string;
    },
    {
      description: string;
    },
    {
      description: string;
    },
    {
      description: string;
    },
  ];
}

export const BenefitsCarrierSection = ({ headingH3, items }: BenefitsCarrierSectionProps) => {
  const icons = [LikeHand, TimeFast, HeartHand, DeliveryIcon];
  const titles = ['Ease of use', 'Instant quotes', 'Trusted partners', 'Comprehensive services'];

  return (
    <Section>
      <Container>
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <Paragraph className="text-[#B38217] font-semibold mb-3">Benefits</Paragraph>
          <HeadingH3 className="text-4xl leading-[44px]">{headingH3}</HeadingH3>
        </div>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, index) => {
              const Icon = icons[index];
              return (
                <BenefitsCarrierItem
                  key={index}
                  title={titles[index]}
                  description={item.description}
                  icon={<Icon className="text-[#F9C42E] w-[28px] h-[28px] relative z-[2]" />}
                />
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
};

const BenefitsCarrierItem = ({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: ReactNode;
}) => {
  return (
    <div className="flex gap-5 flex-col items-center justify-start">
      <div className="w-14 h-14 relative rounded-2xl bg-[#FEF8EC] flex items-center justify-center">
        {icon}
      </div>
      <div className="text-center">
        <Paragraph className="text-xl leading-[30px] text-[#101828] font-semibold mb-2">
          {title}
        </Paragraph>
        <Paragraph className="text-[#667085]">{description}</Paragraph>
      </div>
    </div>
  );
};
