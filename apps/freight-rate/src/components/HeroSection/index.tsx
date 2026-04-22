import { Container } from '@/components/Shared/Container';
import { Paragraph } from '@/components/Typography/Paragraph';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
import Image, { StaticImageData } from 'next/image';
import React, { ReactNode } from 'react';
import { ClockStopwatch, CurrencyDollarCircle, User_03 } from '../Shared/Icons';

const HeroForm = dynamic(() => import('./HeroForm'), {
  loading: () => <p>Loading...</p>,
  ssr: false,
});

interface HeroSectionProps {
  heroBgImage: StaticImageData;
  heroBgImageMob?: StaticImageData;
  title?: string;
  headingText: React.ReactNode;
  headingTextClassName?: string;
  imageWrapperClassName?: string;
  description: React.ReactNode;
  withBgOverlay?: boolean;
  imageClassName?: string;
  showFeatures?: boolean;
}

interface HeroSectionForSanityDataProps
  extends Omit<HeroSectionProps, 'heroBgImage' | 'heroBgImageMob'> {
  sanityHeroBgImage: ReactNode;
}

export const HeroSection = ({ showFeatures = true, ...props }: HeroSectionProps) => {
  return (
    <>
      <HeroSectionSlot>
        <HeroSlot {...props}>
          <HeroForm />
        </HeroSlot>

        {showFeatures && (
          <Container className="relative">
            <HeroSectionFeaturesItems />
          </Container>
        )}
      </HeroSectionSlot>
    </>
  );
};

export const HeroSectionForSanityData = ({
  sanityHeroBgImage,
  title,
  headingText,
  headingTextClassName,
  imageWrapperClassName,
  description,
}: HeroSectionForSanityDataProps) => {
  return (
    <>
      <section className="relative" id="hero">
        <div
          className={cn(
            'relative 2xl:min-h-[33vw] min-h-[540px] flex items-center lg:mb-[109px] sm:mb-[200px] mb-[250px]',
            imageWrapperClassName,
          )}
        >
          <div className="absolute w-full h-full top-0 left-0 right-0 bottom-0 overflow-hidden z-[1] bg-black ">
            <>{sanityHeroBgImage}</>
          </div>
          <div className="absolute left-0 w-[95%] z-[2] h-full bg-gradient-to-r from-[#272627] to-black/0 "></div>

          <Container className="relative z-10 lg:pb-[140px] pb-[220px] pt-[168px] h-full">
            <div className={cn('xl:pr-[24rem] lg:pr-[19rem]', headingTextClassName)}>
              {title && (
                <p className="text-base font-semibold text-yellow-400 font-sans mb-2">{title}</p>
              )}

              <h1 className="sm:text-4xl text-3xl sm:leading-[60px] font-bold text-white mb-6 tracking-tightest">
                {headingText}
              </h1>
              <div className="max-w-[670px] text-lg text-gray-300">{description}</div>
            </div>
          </Container>
          <Container className="absolute bottom-0 z-10 left-1/2 -translate-x-1/2  translate-y-1/2">
            <HeroForm />
          </Container>
        </div>

        <Container className="relative">
          <HeroSectionFeaturesItems />
        </Container>
      </section>
    </>
  );
};

const HeroSectionFeaturesItems = () => {
  type HomeFeatures = {
    iconComponent: React.FC<React.SVGProps<SVGSVGElement>>;
    textContent: string;
  };

  const homeFeatures: HomeFeatures[] = [
    { iconComponent: ClockStopwatch, textContent: 'Instant quotes – no registration necessary' },
    { iconComponent: CurrencyDollarCircle, textContent: 'Best prices – no hidden fees' },
    { iconComponent: User_03, textContent: 'Network of curated carriers' },
  ];

  return (
    <div className="w-full justify-between lg:items-start items-center gap-6 inline-flex lg:flex-row flex-col">
      {homeFeatures.map((feature, index) => {
        const IconComponent = feature.iconComponent;
        return (
          <div
            key={index}
            className="rounded-2xl lg:justify-start items-center gap-2 flex  lg:flex-row justify-center flex-col"
          >
            <div className="w-12 h-12 min-w-[48px] flex items-center justify-center text-golden-500">
              <IconComponent className="w-6 h-6" />
            </div>
            <div className="flex-col justify-start items-start gap-5 inline-flex">
              <div className="self-stretch  flex-col justify-start items-start gap-2 flex">
                <div className="text-gray-900 text-lg font-semibold lg:text-left text-center">
                  {feature.textContent}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
export const HeroSectionSlot = ({ children }) => {
  return (
    <section className="relative" id="hero">
      {children}
    </section>
  );
};

interface HeroSectionSlotProps extends Omit<HeroSectionProps, 'showFeatures'> {
  children: ReactNode;
}

export const HeroSlot = ({
  children,
  imageWrapperClassName,
  withBgOverlay,
  heroBgImage,
  heroBgImageMob,
  imageClassName,
  headingTextClassName,
  title,
  headingText,
  description,
}: HeroSectionSlotProps) => {
  return (
    <div
      className={cn(
        'relative 2xl:min-h-[33vw] min-h-[540px] flex items-center lg:mb-[109px] sm:mb-[200px] mb-[250px]',
        imageWrapperClassName,
      )}
    >
      {withBgOverlay && (
        <div className="absolute left-0 w-[95%] z-[2] h-full bg-gradient-to-r from-black via-black/[65%] to-black/0 "></div>
      )}
      <div className="absolute w-full h-full top-0 left-0 right-0 bottom-0 overflow-hidden z-[1] bg-black ">
        <Image
          placeholder="blur"
          sizes="(max-width: 480px) 500px, (max-width: 768px) 800px, (max-width: 992px) 1280px"
          src={heroBgImage}
          alt="Freight Rate platform showing instant LTL and FTL quote comparison from multiple carriers"
          priority={true}
          quality={79}
          className={cn(
            'absolute w-auto 2xl:min-h-[33vw] h-full max-w-none -translate-x-[67%] lg:-translate-x-1/2 left-1/2',
            heroBgImageMob && 'hidden sm:block',
            imageClassName,
          )}
        />

        {heroBgImageMob && (
          <Image
            placeholder="blur"
            width={500}
            height={500}
            src={heroBgImageMob}
            alt="Freight Rate platform showing instant LTL and FTL quote comparison from multiple carriers"
            priority={true}
            fetchPriority="high"
            quality={78}
            className="absolute w-full h-full sm:hidden object-cover "
          />
        )}
      </div>
      <div className="absolute z-[2] w-full h-full bg-black/25 lg:hidden"></div>

      <Container className="relative z-10 lg:pb-[140px] pb-[220px] pt-[168px] h-full">
        <div className={cn('xl:pr-[24rem] lg:pr-[19rem]', headingTextClassName)}>
          {title && (
            <p className="text-base font-semibold text-yellow-400 font-sans mb-2">{title}</p>
          )}

          <h1 className="sm:text-4xl text-3xl sm:leading-[60px] font-bold text-white mb-6 tracking-tightest">
            {headingText}
          </h1>
          <div className="max-w-[670px]">
            <Paragraph className="text-lg text-gray-300">{description}</Paragraph>
          </div>
        </div>
      </Container>
      <Container className="absolute bottom-0 z-10 left-1/2 -translate-x-1/2  translate-y-1/2">
        {children}
      </Container>
    </div>
  );
};
