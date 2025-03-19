import { HeroSectionSlot, HeroSlot } from '@/components/HeroSection';
import HeroImage from '../../../../public/assets/images/calculator-page/freight-class-hero.webp';
import dynamic from 'next/dynamic';

const QuoteForm = dynamic(() => import('./QuoteForm'), {
  loading: () => <p>Loading...</p>,
  ssr: false,
});

export const FreightClassCalculatorHeroSection = () => {
  return (
    <HeroSectionSlot>
      <HeroSlot
        heroBgImage={HeroImage}
        headingText={
          <>
            Freight Class <span className="text-yellow-400">Calculator</span>
          </>
        }
        description={<>Get Accurate Freight Classifications with Our Freight Class Calculator</>}
        withBgOverlay
        imageClassName="w-full object-cover left-0 transform -translate-x-0 lg:-translate-x-[67%] lg:lg:-translate-x-1/2 lg:left-1/2"
        imageWrapperClassName="h-[600px] md:h-auto"
      >
        <QuoteForm />
      </HeroSlot>
    </HeroSectionSlot>
  );
};
