import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import OrderingImage from '../../../../public/assets/images/home-page-1.webp';
import PlanningImage from '../../../../public/assets/images/home-page-2.webp';
import TransportationImage from '../../../../public/assets/images/home-page-3.webp';
import DeliveryImage from '../../../../public/assets/images/home-page-4.webp';
import { ImageWithContent } from '@/components/Shared/ImageWithContent';

export const HowItWorksSection = () => {
  return (
    <Section id="how-it-works">
      <Container>
        <div className="flex flex-col gap-24">
          <div className="mx-auto max-w-3xl">
            <HeadingH2 className="mb-5 text-center">How It Works</HeadingH2>
            <Paragraph className="text-center">
              Access Your Tailored Freight Quote Through Our Platform: Simply enter your shipping
              details into our intuitive system, and receive a personalized freight quote designed
              to offer competitive pricing and smart logistics solutions. Our platform is engineered
              to cater to your specific shipping requirements with precision and efficiency.
            </Paragraph>
          </div>

          <ImageWithContent
            imageUrl={OrderingImage}
            imageAlt="Step 1: Enter freight shipment details for instant quote"
            content={{
              numberValue: '01',
              heading: 'Ordering and Consultation',
              textContent:
                'Begin with a Custom Freight Quote: Share your shipping needs, and our experts will craft a tailored freight quote, ensuring optimal pricing and logistics solutions.',
              listItems: ['Personalized Approach', 'Expert Guidance', 'Cost Reduction'],
            }}
          />
          <ImageWithContent
            imageUrl={PlanningImage}
            imageAlt="Planning and Coordination"
            content={{
              numberValue: '02',
              heading: 'Planning and Coordination',
              textContent:
                'Strategic Freight Planning: Post-quote, we meticulously plan every aspect of your shipment, from carrier selection to route optimization, ensuring a seamless shipping experience.',
              listItems: ['Efficient Routing', 'Carrier Selection', 'Reduced Risk of Delays'],
            }}
            reverse
          />
          <ImageWithContent
            imageUrl={TransportationImage}
            imageAlt="Transportation and Monitoring"
            content={{
              numberValue: '03',
              heading: 'Transportation and Monitoring',
              textContent:
                'Reliable Transportation with Real-Time Insights: From pickup to delivery, we monitor your cargo closely, providing real-time updates for a stress-free shipping process.',
              listItems: ['Reliable Delivery', 'Real-Time Tracking', 'Resource Savings'],
            }}
          />
          <ImageWithContent
            imageUrl={DeliveryImage}
            imageAlt="Delivery and Reporting"
            content={{
              numberValue: '04',
              heading: 'Delivery and Reporting',
              textContent:
                'Comprehensive Delivery and Detailed Reporting: Receive your cargo on time, accompanied by thorough reporting on every aspect of the shipment, ensuring complete transparency.',
              listItems: ['Comprehensive Reporting', 'Post-Delivery Support'],
            }}
            reverse
          />
        </div>
      </Container>
    </Section>
  );
};
