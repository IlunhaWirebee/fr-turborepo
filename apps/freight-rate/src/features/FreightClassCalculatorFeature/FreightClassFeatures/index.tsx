import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { DeliveryIcon, DensityBoxesIcon, PalletExportIcon, Truck } from '@/components/Shared/Icons';
import { FeatureIconWrapper } from '@/components/Shared/FeatureIconWrapper';
import { Paragraph } from '@/components/Typography/Paragraph';
import HeroForm from '@/components/HeroSection/HeroForm';
import { Calculator } from 'lucide-react';

export const FREIGHT_CLASS_FEATURES_SECTION_ID = 'freight-class-features';

export const FreightClassFeatures = () => {
  return (
    <Section id={FREIGHT_CLASS_FEATURES_SECTION_ID}>
      <Container>
        <HeadingH2 className="text-center mb-16">
          Features of Our Freight Class Calculator
        </HeadingH2>

        <HeroForm />

        <FreightClassFeaturesItems />
      </Container>
    </Section>
  );
};

const FreightClassFeaturesItems = () => {
  const items = [
    {
      title: 'Free Freight Class Calculator',
      description:
        'Use our free freight class calculator to get instant results without any hassle.',
      icon: Calculator,
      row: 1,
    },
    {
      title: 'Density Calculation',
      description:
        'Calculate freight density using our freight density class calculator, ensuring you meet the standards for LTL and FTL shipments.',
      icon: DensityBoxesIcon,
      row: 1,
    },
    {
      title: 'NMFC Freight Class',
      description:
        'Get the correct NMFC classification to avoid discrepancies and ensure smooth transportation.',
      icon: DeliveryIcon,
      row: 1,
    },
    {
      title: 'Carrier-Specific Calculators',
      description:
        'Our freight rates calculator pulls real-time data to ensure you always get the most accurate and competitive rates.',
      icon: Truck,
      row: 2,
    },
    {
      title: 'Multiple Pallets',
      description:
        'Our freight class calculator for multiple pallets simplifies the classification of bulk shipments, ensuring accurate rates even for large, complex orders.',
      icon: PalletExportIcon,
      row: 2,
    },
  ];
  return (
    <div className="grid gap-8 mt-20">
      <div className="grid gap-8 lg:grid-cols-3">
        {items
          .filter((i) => i.row === 1)
          .map((item, index) => {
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
      <div className="grid gap-8 lg:grid-cols-2">
        {items
          .filter((i) => i.row === 2)
          .map((item, index) => {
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
    </div>
  );
};
