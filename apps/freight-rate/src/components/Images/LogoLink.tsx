import { cn } from '@/lib/utils';
import { Link as ScrollLink } from 'react-scroll';
import Image from 'next/image';
import FreightRate_logo_black from '../../../public/assets/images/FreightRate_logo_black.svg';
import FreightRate_logo_white from '../../../public/assets/images/FreightRate_logo_white.svg';
import Link from 'next/link';

export const LogoLink = ({
  black,
  isHome,
  opacity,
}: {
  black?: boolean;
  isHome?: boolean;
  opacity?: number;
}) => {
  return (
    <>
      {isHome ? (
        <ScrollLink
          to={'hero'}
          spy={true}
          smooth={true}
          offset={0}
          duration={500}
          className="cursor-pointer"
        >
          <div className="relative z-10">
            <Image
              alt="Freight Rate - instant freight quote comparison platform"
              loading="eager"
              priority={true}
              src={FreightRate_logo_white}
              className={'opacity-100 transition-opacity duration-150'}
            />
            <Image
              alt="Freight Rate - instant freight quote comparison platform"
              loading="eager"
              priority={true}
              src={FreightRate_logo_black}
              style={{ opacity: opacity }}
              className={cn('absolute top-0 opacity-0 transition-opacity duration-150')}
            />
          </div>
        </ScrollLink>
      ) : (
        <Link href="/" className="p-0">
          {black ? (
            <Image
              alt="Freight Rate - instant freight quote comparison platform"
              src={FreightRate_logo_black}
            />
          ) : (
            <Image
              alt="Freight Rate - instant freight quote comparison platform"
              src={FreightRate_logo_white}
            />
          )}
        </Link>
      )}
    </>
  );
};
