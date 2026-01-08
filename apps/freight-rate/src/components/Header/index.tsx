import { cn } from '@/lib/utils';
import { Container } from '../Shared/Container';
import { LogoLink } from '../Images/LogoLink';
import { ChevronDown, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWindowSize } from '@/hooks/useWindowEvents';
import { useRouter } from 'next/router';
import { Button } from '@/components/Shared/Button';
import Link from 'next/link';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { userState } from '@/states/user';
import { getAQuoteLoginModalState } from '@/states';
import { DropdownMenu } from './DropdownMenu';
import { User } from '@/@types/main';
import { ButtonsForLoggedUser } from './ButtonsForLoggedUser';

interface HeaderProps {
  isFixed?: boolean;
  whiteBg?: boolean;
  isHome?: boolean;
  hideLinks?: boolean;
  onGetAQuoteClick?: () => void;
}

const getAQuotesUrl = '/get-a-quote';

export const Header = ({ isFixed, whiteBg, isHome, hideLinks, onGetAQuoteClick }: HeaderProps) => {
  const userData = useRecoilValue(userState);
  const { user } = userData;
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);
  const [headerBgOpacity, setHeaderBgOpacity] = useState(0);
  const [whiteHeader, setWhiteHeader] = useState(whiteBg);
  const [headerHeight, setHeaderHeight] = useState('h-20');
  const setGetAQuoteLoginModalState = useSetRecoilState(getAQuoteLoginModalState);

  const { windowSize } = useWindowSize();

  const router = useRouter();
  useEffect(() => {
    if (!isFixed) {
      return;
    }
    const handleWindowScroll = () => {
      if (typeof window === 'undefined') {
        return;
      }
      const { scrollY } = window;

      if (!scrollY) {
        setHeaderHeight('h-20');
        setHeaderBgOpacity(0);
        setWhiteHeader(false);
        return;
      }
      if (scrollY > 60) {
        setHeaderHeight('h-20');
        setWhiteHeader(true);
      }
      if (scrollY > 100) {
        setHeaderBgOpacity(1);
        setHeaderHeight('h-[4.5rem]');
        return;
      }
      setHeaderBgOpacity(scrollY / 100);
    };
    window.addEventListener('scroll', handleWindowScroll);

    return () => {
      window.removeEventListener('scroll', handleWindowScroll);
    };
  }, [
    setHeaderHeight,
    setHeaderBgOpacity,
    setWhiteHeader,
    headerBgOpacity,
    whiteHeader,
    headerHeight,
  ]);

  return (
    <header
      className={cn(
        'relative transition-opacity duration-100 z-[100]',
        isFixed ? 'fixed w-full top-0' : 'border-b border-gray-100',
      )}
    >
      {isFixed && (
        <div
          className={cn('bg-white absolute z-0 w-full h-full border-b border-gray-100 shadow-sm')}
          style={{ opacity: headerBgOpacity }}
        ></div>
      )}

      <Container className="relative z-20">
        <nav
          className={cn(
            'w-full justify-between items-center inline-flex transition-all duration-500',
            headerHeight,
          )}
        >
          <LogoLink black={whiteHeader} isHome={isHome} opacity={headerBgOpacity} />
          <div
            className={cn(
              'justify-between items-center lg:gap-5 xl:gap-10 lg:pl-5 lg:flex lg:static lg:bg-transparent lg:h-auto absolute top-0 left-0 right-0 bottom-0 bg-white w-full h-screen z-[99] hidden',
              windowSize?.innerWidth && windowSize?.innerWidth <= 1024 && showMobileMenu
                ? 'block overflow-auto'
                : '',
            )}
          >
            <div className="lg:block flex justify-center">
              {!hideLinks && (
                <div className="justify-start items-end lg:items-center flex-col lg:flex-row flex pt-[70px] relative -left-4 lg:left-0 lg:pt-0 max-w-32 lg:max-w-none">
                  <Link
                    href="/features"
                    className={cn(
                      'lg:text-gray-200 text-gray-900 text-base font-semibold leading-normal hover:text-yellow-400 p-4 ',
                      whiteHeader ? 'lg:text-gray-600' : '',
                      router.pathname === '/features' ? 'lg:text-yellow-400' : ' ',
                    )}
                  >
                    Features
                  </Link>

                  <DropdownMenu
                    itemsWrapperClassName="z-[99]"
                    className="-right-[26px] lg:right-0"
                    trigger={
                      <Button
                        variant={'link'}
                        className={cn(
                          'lg:text-gray-200 text-gray-900 text-base font-semibold leading-normal hover:text-yellow-400 p-4 gap-2 focus:text-yellow-400 pr-3.5',
                          whiteHeader ? 'lg:text-gray-600' : '',
                          router.pathname === '/ltl-freight' || router.pathname === '/truckload-ftl'
                            ? 'lg:text-yellow-400'
                            : '',
                        )}
                      >
                        Services
                        <ChevronDown className=" w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                      </Button>
                    }
                    options={[
                      { label: 'LTL Freight', href: '/ltl-freight' },
                      { label: 'Truckload FTL', href: '/truckload-ftl' },
                    ]}
                  />
                  <Link
                    href="/carriers"
                    className={cn(
                      'lg:text-gray-200 text-gray-900 text-base font-semibold leading-normal hover:text-yellow-400 p-4',
                      whiteHeader ? 'lg:text-gray-600' : '',
                      router.pathname === '/carriers' ? 'lg:text-yellow-400' : '',
                    )}
                  >
                    Carriers
                  </Link>

                  <DropdownMenu
                    itemsWrapperClassName="w-[240px]"
                    className="-right-[26px] lg:right-0"
                    trigger={
                      <Button
                        variant={'link'}
                        className={cn(
                          'lg:text-gray-200 text-gray-900 text-base font-semibold leading-normal hover:text-yellow-400 p-4 gap-2 focus:text-yellow-400 pr-3.5',
                          whiteHeader ? 'lg:text-gray-600' : '',
                          router.pathname === '/freight-calculator' ||
                            router.pathname === '/freight-class-calculator'
                            ? 'lg:text-yellow-400'
                            : '',
                        )}
                      >
                        Calculator
                        <ChevronDown className=" w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                      </Button>
                    }
                    options={[
                      { label: 'Freight Calculator', href: '/freight-calculator' },
                      { label: 'Freight Class Calculator', href: '/freight-class-calculator' },
                    ]}
                  />
                  <Link
                    href="/about-us"
                    className={cn(
                      'lg:text-gray-200 text-gray-900 text-base font-semibold leading-normal hover:text-yellow-400 p-4',
                      whiteHeader ? 'lg:text-gray-600' : '',
                      router.pathname === '/about-us' ? 'lg:text-yellow-400' : '',
                    )}
                  >
                    About Us
                  </Link>
                  <Link
                    href="/blog"
                    className={cn(
                      'lg:text-gray-200 text-gray-900 text-base font-semibold leading-normal hover:text-yellow-400 p-4',
                      whiteHeader ? 'lg:text-gray-600' : '',
                      router.pathname === '/blog' ? 'lg:text-yellow-400' : '',
                    )}
                  >
                    Blog
                  </Link>
                </div>
              )}
            </div>

            {user ? (
              <div>
                <ButtonsForLoggedUser
                  hideLinks={hideLinks}
                  user={user as User}
                  onGetAQuoteClick={onGetAQuoteClick}
                />
              </div>
            ) : (
              <div
                className={cn(
                  'lg:justify-start justify-center items-center gap-3 flex mt-6 lg:mt-0',
                  hideLinks && 'lg:flex-row flex-col mt-24',
                )}
              >
                <div>
                  {router.pathname.includes(getAQuotesUrl) ? (
                    <Button
                      variant={'link'}
                      className={cn(
                        'lg:text-gray-200 text-gray-900 text-base font-semibold px-[18px] leading-normal hover:text-yellow-400 focus:text-yellow-400',
                        whiteHeader ? 'lg:text-gray-600' : '',
                      )}
                      onClick={() => setGetAQuoteLoginModalState(true)}
                    >
                      Log in
                    </Button>
                  ) : (
                    <Link
                      rel="nofollow"
                      href="/login"
                      className={cn(
                        'lg:text-gray-200 text-gray-900 text-base font-semibold px-[18px] leading-normal hover:text-yellow-400',
                        whiteHeader ? 'lg:text-gray-600' : '',
                      )}
                    >
                      Log in
                    </Link>
                  )}
                </div>
                <div>
                  <Button
                    variant={'tertiary'}
                    href="/sign-up"
                    className=" text-base font-semibold px-[18px] leading-normal rounded-lg "
                  >
                    Sign up
                  </Button>
                </div>
              </div>
            )}
          </div>
          {showMobileMenu}
          <Button
            className="w-10 h-10 p-0 lg:hidden relative z-[100]"
            onClick={() => {
              setShowMobileMenu(!showMobileMenu);
            }}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </nav>
      </Container>
    </header>
  );
};
