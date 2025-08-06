import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { Fragment, useState } from 'react';
import { Button } from '@/components/Shared/Button';
import { cn } from '@/lib/utils';
import { Paragraph } from '@/components/Typography/Paragraph';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import LtlImage from '../../../../public/assets/images/calculator-page/ltl-slider.webp';
import FtlImage from '../../../../public/assets/images/calculator-page/ftl-slider.webp';
import InternalImage from '../../../../public/assets/images/calculator-page/internal-slider.webp';
import ForwardImage from '../../../../public/assets/images/calculator-page/forward-slider.webp';
import TrucksImage from '../../../../public/assets/images/calculator-page/truck-slider.webp';
import Image from 'next/image';
import Link from 'next/link';

export const TypesTabs = () => {
  const [current, setCurrent] = useState(0);

  const items = [
    {
      title: 'LTL Freight',
      description:
        'Use our LTL freight quote calculator for less-than-truckload shipping. Perfect for smaller shipments that don’t need a full truck.',
      image: LtlImage,
      link: '/ltl-freight',
    },
    {
      title: 'FTL Freight',
      description:
        'Calculate costs for full truckload shipments with our freight shipping calculator, ideal for large shipments requiring dedicated transport.',
      image: FtlImage,
      link: '/truckload-ftl',
    },
    {
      title: 'International Freight',
      description:
        'Our freight forwarding cost calculator helps you estimate shipping charges for global destinations.',
      image: InternalImage,
    },
    {
      title: 'Freight Forwarding',
      description:
        'Use the freight forwarding cost calculator for international and cross-border logistics.',
      image: ForwardImage,
    },
    {
      title: 'Truck Freight',
      description: 'Estimate over-the-road shipping costs with our truck freight calculator.',
      image: TrucksImage,
    },
  ];
  return (
    <>
      <Section>
        <Container>
          <div className="flex items-start lg:items-center lg:justify-between flex-col lg:flex-row mb-10 gap-4 ">
            <HeadingH2 className="text-3xl">Types of Freight Calculated</HeadingH2>
            <Button variant={'tertiary'} size={'md'} className="rounded-lg">
              Get started
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="lg:py-[49px] py-8">
              <div className="flex flex-col gap-4 pl-7 relative">
                <div className="absolute left-0 h-full w-1 rounded-md bg-[#1018281A]/10"></div>

                {items.map((item, index) => {
                  const isActive = current === index;

                  if (isActive && item.link) {
                    return (
                      <Link key={index} href={item.link} target="_blank">
                        <div
                          className={cn(
                            'px-8 border-[2px] rounded-2xl max-w-[516px] relative border-[#F3C04C] shadow-md py-8 group',
                          )}
                        >
                          <div className="absolute  h-[85%] -top-px -left-[29.5px] w-1 rounded-md bg-[#101828]"></div>

                          <button
                            className={cn(
                              'cursor-pointer text-2xl lg:text-3xl font-semibold text-left group-hover:underline underline-offset-4 transition-all',
                            )}
                            onClick={() => {
                              setCurrent(index);
                            }}
                          >
                            {item.title}
                          </button>
                          <Paragraph className="pt-4">{item.description}</Paragraph>
                        </div>
                      </Link>
                    );
                  }

                  return (
                    <Fragment key={index}>
                      <div
                        className={cn(
                          'py-3 px-8 border-[2px] border-transparent rounded-2xl max-w-[516px] relative',
                          current === index && 'border-[#F3C04C] shadow-md py-8',
                        )}
                      >
                        {current === index && (
                          <div className="absolute  h-[85%] -top-px -left-[29.5px] w-1 rounded-md bg-[#101828]"></div>
                        )}
                        <button
                          className={cn(
                            'cursor-pointer text-2xl font-medium text-left',
                            current === index && 'text-2xl lg:text-3xl font-semibold',
                          )}
                          onClick={() => {
                            setCurrent(index);
                          }}
                        >
                          {item.title}
                        </button>
                        {current === index && (
                          <Paragraph className="pt-4">{item.description}</Paragraph>
                        )}
                      </div>
                    </Fragment>
                  );
                })}
              </div>
            </div>
            <div className="xl:min-w-[576px] lg:w-[42vw]">
              {items.map((item, index) => {
                if (current !== index) {
                  return null;
                }

                return (
                  <Image
                    key={index}
                    sizes="(max-width: 992px) 100vw"
                    className="xl:min-w-[576px] lg:max-w-[576px] lg:max-h-[572px] lg:w-[42vw] lg:h-[37.7vw] w-full rounded-3xl object-cover animate-in fade-in duration-300"
                    src={item.image}
                    alt={item.title}
                    priority
                  />
                );
              })}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
};
