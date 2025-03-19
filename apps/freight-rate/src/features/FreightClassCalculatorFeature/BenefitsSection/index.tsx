import { Container } from '@/components/Shared/Container';
import { CheckboxIcon, Graph, TimeFast } from '@/components/Shared/Icons';
import { Section } from '@/components/Shared/Section';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { ReactNode } from 'react';

export const WhyChoose = () => {
  const items = [
    {
      title: 'Save time',
      description: 'Instantly calculate freight class and streamline your shipping process.',
      icon: TimeFast,
    },
    {
      title: 'Avoid errors',
      description: 'Prevent incorrect classifications that could lead to penalties or delays.',
      icon: CheckboxIcon,
    },
    {
      title: 'Improve Efficiency',
      description:
        'Simplify complex shipments with tools for multiple pallet freight class calculation.',
      icon: Graph,
    },
  ];

  return (
    <Section className="lg:pb-[140px]">
      <Container>
        <HeadingH3 className="text-4xl leading-[44px] text-center max-w-3xl mx-auto">
          Why Choose FreightRate’s Freight Class Calculator?
        </HeadingH3>

        <Paragraph className="mt-6 mb-16 text-center">
          Our calculator is designed to optimize your shipping process by providing fast, accurate
          freight class information.
        </Paragraph>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-11">
            {items.map((item, index) => {
              const Icon = item.icon;
              return (
                <Item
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

const Item = ({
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
        <Paragraph className="text-gray-500">{description}</Paragraph>
      </div>
    </div>
  );
};
