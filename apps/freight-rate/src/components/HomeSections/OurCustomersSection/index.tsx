import Image from 'next/image';
import CustomerLogo_1 from '../../../../public/assets/images/our-customers-logos/customer-logo-1.png';
import CustomerLogo_2 from '../../../../public/assets/images/our-customers-logos/customer-logo-2.png';
import CustomerLogo_3 from '../../../../public/assets/images/our-customers-logos/customer-logo-3.png';
import CustomerLogo_4 from '../../../../public/assets/images/our-customers-logos/customer-logo-4.png';
import CustomerLogo_5 from '../../../../public/assets/images/our-customers-logos/customer-logo-5.png';
import CustomerLogo_6 from '../../../../public/assets/images/our-customers-logos/customer-logo-6.png';
import CustomerLogo_7 from '../../../../public/assets/images/our-customers-logos/customer-logo-7.png';
import CustomerLogo_8 from '../../../../public/assets/images/our-customers-logos/customer-logo-8.png';
import CustomerLogo_9 from '../../../../public/assets/images/our-customers-logos/customer-logo-9.png';
import CustomerLogo_10 from '../../../../public/assets/images/our-customers-logos/customer-logo-10.png';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';

export const OurCustomersSection = () => {
  const LOGOS_2 = [
    {
      width: 153,
      height: 49,
      src: CustomerLogo_1,
    },
    {
      width: 112,
      height: 49,
      src: CustomerLogo_2,
    },
    {
      width: 142,
      height: 49,
      src: CustomerLogo_9,
    },
    {
      width: 84,
      height: 49,
      src: CustomerLogo_3,
    },
    {
      width: 151,
      height: 40,
      src: CustomerLogo_4,
    },
    {
      width: 154,
      height: 45,
      src: CustomerLogo_5,
    },
    {
      width: 153,
      height: 35,
      src: CustomerLogo_7,
    },
    {
      width: 287,
      height: 38,
      src: CustomerLogo_8,
    },
    {
      width: 208,
      height: 49,
      src: CustomerLogo_10,
    },
    {
      width: 167,
      height: 45,
      src: CustomerLogo_6,
    },
  ];
  const LOGOS = [
    <Image className="w-[153px] h-[49px]" src={CustomerLogo_1} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_2} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_3} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_4} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_5} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_6} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_7} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_8} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_9} alt="Freight rate customer logo" />,
    <Image className="w-[200px] h-[45px]" src={CustomerLogo_10} alt="Freight rate customer logo" />,
  ];
  return (
    <Section className="bg-white sm:pb-24 pb-10 overflow-hidden" id="customers">
      <Container>
        <div className="sm:px-8">
          <HeadingH2 className="mb-12 font-bold text-center">Our Customers</HeadingH2>
        </div>
      </Container>
      <InfiniteSlider logos={LOGOS_2} />
    </Section>
  );
};

export const InfiniteSlider = ({ logos }) => {
  return (
    <div className="relative m-auto w-[100vw] overflow-hidden bg-white before:absolute before:left-0 before:top-0 before:z-[2] before:h-full before:w-[60px] before:bg-[linear-gradient(to_right,white_0%,rgba(255,255,255,0)_100%)] before:content-[''] after:absolute after:right-0 after:top-0 after:z-[2] after:h-full after:w-[60px] after:-scale-x-100 after:bg-[linear-gradient(to_right,white_0%,rgba(255,255,255,0)_100%)] after:content-['']">
      <div className="animate-infinite-slider flex w-[5382px] gap-28 ">
        {logos.map((logo, index) => {
          return (
            <div className="slide w-auto flex items-center justify-center" key={index}>
              <Image
                loading="eager"
                width={logo.width}
                height={logo.height}
                src={logo.src}
                alt="Freight rate customer logo"
              />
            </div>
          );
        })}
        {logos.map((logo, index) => {
          return (
            <div className="slide w-auto flex items-center justify-center" key={index}>
              <Image
                loading="eager"
                width={logo.width}
                height={logo.height}
                src={logo.src}
                alt="Freight rate customer logo"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
