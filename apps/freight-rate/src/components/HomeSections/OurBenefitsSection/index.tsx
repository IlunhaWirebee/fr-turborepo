import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Truck, ShieldTick, Globe, ImageUserCheck } from '@/components/Shared/Icons';

export const OurBenefitsSection = () => {
  const ourBenefitsItems = [
    {
      iconComponent: Truck,
      name: 'Delivery Speed',
      content:
        'Experience Lightning-Fast Delivery: Our expedited freight quote process ensures your cargo reaches its destination swiftly, minimizing downtime and maximizing productivity.',
    },
    {
      iconComponent: ShieldTick,
      name: 'Security Guarantees',
      content:
        'Unwavering Security: We prioritize the safety of your cargo with robust security measures at every step, providing peace of mind with every freight quote.',
    },
    {
      iconComponent: Globe,
      name: 'Global Reach',
      content:
        'Boundless Global Connections: Access a worldwide network of carriers with our global freight quote services, ensuring your cargo reaches any corner of the world efficiently.',
    },
    {
      iconComponent: ImageUserCheck,
      name: 'Personalized Approach',
      content:
        'Tailored Freight Solutions: Every freight quote is customized to meet your unique shipping requirements, ensuring a solution that fits perfectly with your business needs.',
    },
  ];
  return (
    <Section id="benefits" className="lg:pt-16 pt-20">
      <Container>
        <div>
          <div className="px-8 flex-col justify-start items-start gap-8 flex mb-16">
            <div className=" max-w-3xl mx-auto">
              <HeadingH2 className="mb-5 text-center">Our Benefits</HeadingH2>
              <Paragraph className="text-center">
                Experience Unmatched Advantages with Our Freight Quote Services
              </Paragraph>
            </div>
          </div>

          <div className="px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {ourBenefitsItems.map((ourBenefitsItem, index) => {
                const Icon = ourBenefitsItem.iconComponent;
                return (
                  <div className="flex-col justify-start items-center gap-5 flex" key={index}>
                    <div className="w-14 h-14 p-3.5 bg-orange-50 rounded-2xl justify-center items-center flex">
                      <Icon className="w-7 h-7 text-freight-rate-primary-600"></Icon>
                    </div>
                    <div className="flex-col justify-start items-center gap-2 flex">
                      <HeadingH3>{ourBenefitsItem.name as string}</HeadingH3>
                      <Paragraph className="text-center text-gray-500">
                        {ourBenefitsItem.content as string}
                      </Paragraph>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
};
