import { Container } from '@/components/Shared/Container';
import { Calculator, CompareQuotes, DeliveryIcon, TimeFast } from '@/components/Shared/Icons';
import { Section } from '@/components/Shared/Section';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { ReactNode } from 'react';

export const BenefitsSection = () => {
  const items = [
    {
      title: 'Instant results',
      description: 'Get a shipping estimate immediately with our online freight calculator.',
      icon: TimeFast,
    },
    {
      title: 'Accurate Freight Rates',
      description:
        'Our freight rate calculator free ensures accurate, up-to-date costs for all shipping needs.',
      icon: Calculator,
    },
    {
      title: 'Compare Carrier Rates',
      description:
        'Evaluate multiple carriers with our freight shipping rates calculator to find the best price.',
      icon: CompareQuotes,
    },
    {
      title: 'Plan for Every Shipment',
      description:
        'Whether you need a freight shipping estimate calculator or a detailed LTL calculator, we’ve got you covered.',
      icon: DeliveryIcon,
    },
  ];

  return (
    <Section>
      <Container>
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <HeadingH3 className="text-4xl leading-[44px]">
            Benefits of Using FreightRate for Carrier Quotes
          </HeadingH3>
        </div>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, index) => {
              const Icon = item.icon;
              return (
                <BenefitsCarrierItem
                  key={index}
                  title={item.title}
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
