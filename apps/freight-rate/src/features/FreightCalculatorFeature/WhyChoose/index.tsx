import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import Image from 'next/image';
import WhyChooseImage from '../../../../public/assets/images/calculator-page/why-choose.webp';
import { CreditCardMinus, Globe_2, Graph, SimpleLikeHand } from '@/components/Shared/Icons';
import { FeatureIconWrapper } from '@/components/Shared/FeatureIconWrapper';
import { Paragraph } from '@/components/Typography/Paragraph';

export const WhyChoose = () => {
  return (
    <Section>
      <Container>
        <div className="grid gap-24">
          <HeadingH2 className="text-center">Why Choose Our Freight Calculator?</HeadingH2>
          <Image
            src={WhyChooseImage}
            alt="Why Choose Our Freight Calculator"
            loading="lazy"
            placeholder="blur"
            className="w-full rounded-3xl h-52 sm:h-[400px] object-cover"
          />
          <WhyChooseItems />
        </div>
      </Container>
    </Section>
  );
};

const WhyChooseItems = () => {
  const items = [
    {
      title: 'Free to Use',
      description:
        'Our free freight calculator offers instant access to freight cost estimates, with no obligation to book.',
      icon: CreditCardMinus,
    },
    {
      title: 'User-Friendly Interface',
      description:
        'Our calculator is designed for ease of use, providing instant results in a few clicks.',
      icon: SimpleLikeHand,
    },
    {
      title: 'Comprehensive Coverage',
      description: 'Supports national and international shipments for a wide range of goods.',
      icon: Globe_2,
    },
    {
      title: 'Real-Time Data',
      description:
        'Our freight rates calculator pulls real-time data to ensure you always get the most accurate and competitive rates.',
      icon: Graph,
    },
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-4">
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <div className="p-6 flex flex-col gap-14 bg-gray-50 rounded-3xl" key={index}>
            <FeatureIconWrapper>
              <Icon className="w-6 h-6 text-white" />
            </FeatureIconWrapper>

            <div>
              <Paragraph className="text-xl font-semibold text-left mb-2 text-gray-900">
                {item.title}
              </Paragraph>
              <Paragraph>{item.description}</Paragraph>
            </div>
          </div>
        );
      })}
    </div>
  );
};
