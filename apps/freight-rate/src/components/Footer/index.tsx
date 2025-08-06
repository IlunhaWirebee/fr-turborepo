import { Container } from '@/components/Shared/Container';
import { LogoLink } from '../Images/LogoLink';
import { Paragraph } from '../Typography/Paragraph';
import { Mail, Phone } from 'lucide-react';
import Link from 'next/link';
import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';
import { FacebookIcon, LinkedInIcon, TiaLogoIcon, XIcon } from '../Shared/Icons';
import { YoutubeIcon } from 'lucide-react';
import TrustpilotLogo from '../../../public/assets/images/Trustpilot.svg';
import GoogleReviewsLogo from '../../../public/assets/images/Google_Review.svg';
import Image from 'next/image';
import { Button } from '@/components/Shared/Button';

export const Footer = ({ isHome, hideLinks }: { isHome?: boolean; hideLinks?: boolean }) => {
  const userData = useRecoilValue(userState);
  const { user } = userData;

  const footerLinks = [
    { label: 'Features', route: '/features' },
    { label: 'About Us', route: '/about-us' },
    { label: 'Case Studies', route: '/case-studies' },
    { label: 'Contact', route: '/contact' },
    { label: 'FAQ', route: '/faq' },
  ];

  return (
    <footer className="pt-16 pb-12 bg-[#0F0F3E]">
      <Container>
        <div className="justify-between items-start flex lg:flex-row flex-col gap-10 lg:gap-0">
          <div className="w-80 flex-col justify-start items-start gap-8 flex">
            <LogoLink isHome={isHome} />
            <Paragraph className="text-gray-400">
              A cutting-edge, tech-focused freight platform created specifically to support the
              growth of your business.
            </Paragraph>

            <div className="flex gap-8 items-center">
              <Link href="https://g.page/r/CaJ1KMSyuNBpEBM/review" target="_blank">
                <Image src={GoogleReviewsLogo} alt="Google Reviews Logo" width={82} height={40} />
              </Link>
              <Link href="https://www.trustpilot.com/review/www.freightrate.com" target="_blank">
                <Image src={TrustpilotLogo} alt="Trustpilot Logo" width={92} height={40} />
              </Link>
            </div>
          </div>
          <div className=" justify-start items-start gap-14 flex md:flex-row flex-col">
            <div className="justify-start items-start gap-14 flex  md:flex-row flex-col">
              {!hideLinks && (
                <div className="w-36 flex-col justify-start items-start gap-4 flex">
                  <div className="text-gray-500 text-sm font-semibold leading-tight">Product</div>
                  <div className="flex-col justify-start items-start gap-3 flex">
                    {footerLinks.map((link, index) => {
                      return (
                        <div className="justify-start items-center gap-3 flex" key={index}>
                          {
                            <Link
                              href={link.route}
                              className="text-gray-200 text-base font-semibold h-auto hover:text-yellow-400 p-0"
                            >
                              {link.label}
                            </Link>
                          }
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="w-38 flex-col justify-between items-start gap-8 flex">
                {!user && (
                  <div className=" flex-col justify-start items-start gap-4 flex">
                    <div className="text-gray-500 text-sm font-semibold leading-tight">Account</div>
                    <div className="flex-col justify-start items-start gap-3 flex">
                      <div className="justify-start items-center gap-2 flex">
                        <Link
                          rel="nofollow"
                          href="/login"
                          className="text-gray-200 text-base font-semibold leading-normal hover:text-yellow-400 p-0 h-auto"
                        >
                          Log in
                        </Link>
                      </div>
                      <div className="justify-start items-center gap-2 flex">
                        <Link
                          href="/sign-up"
                          className="text-gray-200 text-base font-semibold leading-normal hover:text-yellow-400 p-0 h-auto"
                        >
                          Sign up
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {!hideLinks && (
                  <div className=" flex-col justify-start items-start gap-4 flex">
                    <div className="text-gray-500 text-sm font-semibold leading-tight">
                      Resources
                    </div>
                    <div className="flex-col justify-start items-start gap-3 flex">
                      <div className="justify-start items-center gap-2 flex">
                        <Link
                          href="/carriers"
                          className="text-gray-200 text-base font-semibold leading-normal hover:text-yellow-400 p-0 h-auto"
                        >
                          Carriers
                        </Link>
                      </div>
                      <div className="justify-start items-center gap-2 flex">
                        <Link
                          href="/blog"
                          className="text-gray-200 text-base font-semibold leading-normal hover:text-yellow-400 p-0 h-auto"
                        >
                          Blog
                        </Link>
                      </div>
                      <div className="justify-start items-center gap-2 flex">
                        <Link
                          href="/freight-class-calculator"
                          className="text-gray-200 text-base font-semibold leading-normal hover:text-yellow-400 p-0 h-auto"
                        >
                          Freight Class Calculator
                        </Link>
                      </div>
                      <div className="justify-start items-center gap-2 flex">
                        <Link
                          href="/freight-calculator"
                          className="text-gray-200 text-base font-semibold leading-normal hover:text-yellow-400 p-0 h-auto"
                        >
                          Freight Calculator
                        </Link>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-200">
                        <Link
                          href="https://freightrate.com/carriers/fedex-freight-quote/"
                          className=" text-base font-semibold h-auto hover:text-yellow-400 p-0"
                        >
                          FedEx
                        </Link>
                        |
                        <Link
                          href="https://freightrate.com/carriers/ups-freight-quote/"
                          className=" text-base font-semibold h-auto hover:text-yellow-400 p-0"
                        >
                          UPS
                        </Link>
                        |
                        <Link
                          href="https://freightrate.com/carriers/tforce-freight-quote/"
                          className=" text-base font-semibold h-auto hover:text-yellow-400 p-0"
                        >
                          All
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex-col justify-start items-start gap-8 flex">
              <div className="flex flex-col gap-4">
                <div className="text-gray-500 text-sm font-semibold leading-tight">Contacts</div>
                <div className="flex-col justify-start items-start gap-2 flex">
                  <div className="justify-start items-center gap-2 flex">
                    <Mail className="w-6 text-yellow-400" />
                    <Link
                      href="mailto:info@freightrate.com"
                      className="text-white text-base font-normal leading-normal hover:text-yellow-400 p-0 h-auto"
                    >
                      info@freightrate.com
                    </Link>
                  </div>
                  <div className="justify-start items-center gap-2 flex">
                    <Phone className="w-6 text-yellow-400" />
                    <Link
                      href="tel:+12168206400"
                      className="text-white text-base font-normal leading-normal hover:text-yellow-400 p-0 h-auto"
                    >
                      (216) 820-6400
                    </Link>
                  </div>
                </div>
              </div>

              <div className="w-full justify-start items-center gap-6 inline-flex">
                <a
                  href="https://www.linkedin.com/company/freightratecom"
                  target="_blank"
                  className="text-gray-400 hover:text-white transition-all"
                >
                  <LinkedInIcon className="w-6 h-6" />
                </a>
                <a
                  href="https://x.com/FreightRatecom"
                  target="_blank"
                  className="text-gray-400 hover:text-white transition-all"
                >
                  <XIcon className="w-6 h-6" />
                </a>
                <a
                  href="https://www.facebook.com/FreightRatecom"
                  target="_blank"
                  className="text-gray-400 hover:text-white transition-all"
                >
                  <FacebookIcon className="w-6 h-6" />
                </a>
                <a
                  href="https://www.youtube.com/channel/UChoewRb4jmKFkxY4kHSmAog"
                  target="_blank"
                  className="text-gray-400 hover:text-white transition-all"
                >
                  <YoutubeIcon className="w-6 h-6" />
                </a>
              </div>
              <Button href="/about-us/#tia-membership" className="bg-white h-11" variant={'link'}>
                <div className="flex items-center justify-center gap-3 text-gray-900 font-medium text-sm leading-[18px]">
                  <span>Member of</span>
                  <TiaLogoIcon className="w-[49px]" />
                </div>
              </Button>
            </div>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-slate-600 justify-start items-center gap-8 flex  md:flex-row flex-col">
          <div className="grow shrink basis-0 text-gray-300 text-base font-normal leading-normal text-center md:text-left">
            © 2025 Soteria Logistics, LLC. All Rights Reserved
          </div>
          <div className="self-stretch items-start gap-4 flex md:justify-start justify-center">
            <Link
              href="/terms"
              className="text-gray-400 text-base font-normal leading-normal hover:text-white p-0 h-auto"
            >
              Terms and Conditions
            </Link>
            <Link
              href="/privacy-policy"
              className="text-gray-400 text-base font-normal leading-normal hover:text-white p-0 h-auto"
            >
              Privacy Policy
            </Link>
            <Link
              href="/cookies"
              className="text-gray-400 text-base font-normal leading-normal hover:text-white p-0 h-auto"
            >
              Cookies
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
};
