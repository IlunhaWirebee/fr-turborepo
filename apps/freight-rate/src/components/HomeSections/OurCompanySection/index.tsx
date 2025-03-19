import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Subheading } from '@/components/Typography/Subheading';
import OurCompanyBanner from '../../../../public/assets/images/our-company.webp';
import Image from 'next/image';
import { TextWithCheckIcon } from '@/components/Typography/TextWithCheckIcon';
import Link from 'next/link';

export const OurCompanySection = () => {
  return (
    <Section id="about-us">
      <Container>
        <div className="max-w-3xl justify-start items-start gap-24 inline-flex">
          <div className="grow shrink basis-0 flex-col justify-start items-start gap-5 flex">
            <div className="flex-col justify-start items-start gap-3 flex">
              <Subheading>OUR COMPANY</Subheading>
              <HeadingH2>
                Freight Rate: Your Trusted
                <span className="block">Partner in Freight Rates and Logistics</span>
              </HeadingH2>
            </div>
            <div className="gap-8 flex flex-col">
              <div className="grow shrink basis-0 ">
                <Paragraph>
                  At{' '}
                  <Link href={'/about-us'} className="underline hover:opacity-70">
                    Freight Rate
                  </Link>
                  , we're more than just a freight quote provider; we're your strategic logistics
                  partner. With years of expertise, we offer:
                </Paragraph>
              </div>
              <div className="grow shrink basis-0 flex flex-col gap-4 pl-4">
                <TextWithCheckIcon>
                  Customized Freight Solutions: Catering to your specific shipping needs with
                  precision.
                </TextWithCheckIcon>
                <TextWithCheckIcon>
                  Global Expertise: Our experience spans across continents, ensuring global
                  standards in every service.
                </TextWithCheckIcon>
                <TextWithCheckIcon>
                  Commitment to Excellence: Dedicated to delivering only the best in freight quote
                  services and customer satisfaction.
                </TextWithCheckIcon>
              </div>
            </div>
          </div>
        </div>
        <Image
          placeholder="blur"
          quality={68}
          src={OurCompanyBanner}
          alt="Our company. Freight rate"
          className="w-full lg:h-[515px] h-[45vw] rounded-3xl mt-16 object-cover"
        />
      </Container>
    </Section>
  );
};
