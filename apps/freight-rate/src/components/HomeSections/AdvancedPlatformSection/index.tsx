import Image from 'next/image';
import AdvancedPlatformImage from '../../../../public/assets/images/adv-platform.webp';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Subheading } from '@/components/Typography/Subheading';
import { TextWithCheckIcon } from '@/components/Typography/TextWithCheckIcon';
export const AdvancedPlatformSection = () => {
  const AdvancedPlatformInfoList = [
    'Streamline Your Logistics with Our All-in-One Platform',
    'Stay In Control with Live Shipment Tracking',
    'Make Informed Choices: Carrier, Rates, and Routing Comparison',
    'Boost Efficiency and Cut Expenses with Error Prevention',
  ];

  return (
    <Section className="bg-gray-50" id="about-platform">
      <Container>
        <div className="justify-start items-center gap-24 flex lg:flex-row flex-col">
          <Image
            placeholder="blur"
            width={576}
            height={572}
            sizes="(max-width: 992px) 100vw"
            src={AdvancedPlatformImage}
            alt="Freight rate. All Your Freight Needs in a Single Location"
            className="lg:max-w-[576px] lg:max-h-[572px] lg:w-[40vw] lg:h-[39.7vw] w-full rounded-3xl"
          />
          <div>
            <div className="mb-10">
              <Subheading className="mb-3">ADVANCED PLATFORM</Subheading>
              <HeadingH2>
                Revolutionize Your Shipping with Our Advanced Freight Quote Platform
              </HeadingH2>
            </div>
            <div className="flex-col justify-start items-start sm:gap-8 gap-4 flex">
              <div>
                <Paragraph className="mb-5">
                  Unlock the full potential of your logistics with our state-of-the-art platform.
                  Designed for ease and efficiency, our platform streamlines the freight quote
                  process, allowing you to:
                </Paragraph>
                <Paragraph>
                  Effortlessly Compare Rates: Access competitive quotes from a myriad of carriers in
                  seconds. <br />
                  Simplified Booking and Tracking: Manage your shipments with ease, from booking to
                  delivery.
                  <br />
                  Intelligent Optimization: Utilize advanced algorithms to find the most
                  cost-effective and reliable shipping options.
                </Paragraph>
              </div>

              <div className="px-4 flex-col justify-start items-start gap-4 flex">
                {AdvancedPlatformInfoList.map((listItem, index) => {
                  return (
                    <TextWithCheckIcon iconClassName="min-w-[24px] w-5 h-5" key={index}>
                      {listItem}
                    </TextWithCheckIcon>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
};
