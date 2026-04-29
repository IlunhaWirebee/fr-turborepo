import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import Fedex from '../../../../public/assets/images/fed-ex.png';
import Vitran from '../../../../public/assets/images/vitran.png';
import XPO from '../../../../public/assets/images/xpo.png';
import DayAndRoss from '../../../../public/assets/images/day-and-ross.png';
import Saia from '../../../../public/assets/images/saia.png';
import Purolator from '../../../../public/assets/images/pulorator.png';
import TForce from '../../../../public/assets/images/tforce.png';
import GLS from '../../../../public/assets/images/gls.png';
import ABF from '../../../../public/assets/images/abf.png';
import CSA from '../../../../public/assets/images/csa.png';
import Manitoulin from '../../../../public/assets/images/manitoulin.png';
import Kindersly from '../../../../public/assets/images/kindersly.png';
import Image from 'next/image';

export const OurCarrierPartners = () => {
  return (
    <>
      <Section>
        <Container>
          <HeadingH2 className="mb-8 font-bold text-center">Our Carrier Partners</HeadingH2>
          <div className="flex-col justify-start items-start gap-[23px] inline-flex">
            <div className="xl:justify-between justify-center items-center inline-flex flex-wrap md:gap-14 gap-4">
              <Image
                width={104}
                height={52}
                placeholder="blur"
                className="w-[104px] h-[52px]"
                src={Fedex}
                alt="FedEx - Freight Rate customer"
              />
              <Image
                width={131}
                height={50}
                placeholder="blur"
                className="w-[131px] h-[50px]"
                src={Vitran}
                alt="Vitran - Freight Rate customer"
              />
              <Image
                width={173}
                height={66}
                placeholder="blur"
                className="w-[173px] h-[66px]"
                src={XPO}
                alt="XPO - Freight Rate customer"
              />
              <Image
                width={54}
                height={76}
                placeholder="blur"
                className="w-[54px] h-[76px]"
                src={DayAndRoss}
                alt="Day & Ross - Freight Rate customer"
              />
              <Image
                width={113}
                height={46}
                placeholder="blur"
                className="w-[113px] h-[46px]]"
                src={Saia}
                alt="Saia - Freight Rate customer"
              />
              <Image
                width={151}
                height={60}
                placeholder="blur"
                className="w-[151px] h-[60px]"
                src={Purolator}
                alt="Purolator - Freight Rate customer"
              />

              <Image
                width={168}
                height={66}
                placeholder="blur"
                className="w-[168px] h-[66px]"
                src={TForce}
                alt="TForce - Freight Rate customer"
              />
              <Image
                width={160}
                height={66}
                placeholder="blur"
                className="w-40 h-[66px]"
                src={GLS}
                alt="GLS - Freight Rate customer"
              />
              <Image
                width={142}
                height={62}
                placeholder="blur"
                className="w-[142px] h-[62px]"
                src={ABF}
                alt="ABF - Freight Rate customer"
              />
              <Image
                width={114}
                height={54}
                placeholder="blur"
                className="w-[114px] h-[54px]"
                src={CSA}
                alt="CSA - Freight Rate customer"
              />
              <Image
                width={132}
                height={59}
                placeholder="blur"
                className="w-[132px] h-[59px]"
                src={Manitoulin}
                alt="Manitoulin - Freight Rate customer"
              />
              <Image
                width={59}
                height={67}
                placeholder="blur"
                className="w-[59px] h-[67px]"
                src={Kindersly}
                alt="Kindersly - Freight Rate customer"
              />
            </div>
          </div>
        </Container>
      </Section>
      <Container>
        {' '}
        <div className="w-full h-[1px] bg-gray-200"></div>
      </Container>
    </>
  );
};
