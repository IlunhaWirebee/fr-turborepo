import { HeroSection } from '@/components/HeroSection';
import HeroBg from '../../../../public/assets/images/home-hero-bg.webp';
import HeroBgMob from '../../../../public/assets/images/home-hero-bg-mob.webp';

export const HomeHeroSection = () => {
  return (
    <HeroSection
      heroBgImage={HeroBg}
      heroBgImageMob={HeroBgMob}
      title="SUPER. SIMPLE. FREIGHT."
      headingText={
        <>
          Effortless <span className="text-yellow-400">Freight Quote</span> Solutions for All Your
          Shipping Needs
        </>
      }
      description={
        <>
          Instantly Compare and Secure the Best Freight Quotes{' '}
          <span className="sm:block">from Top Carriers Nationwide</span>
        </>
      }
    />
  );
};
