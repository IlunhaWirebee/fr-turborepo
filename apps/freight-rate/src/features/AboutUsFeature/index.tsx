import { ContentSection } from '@/components/ContentSection';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Container } from '@/components/Shared/Container';
import { ImageWithContent } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import About_section_1 from '../../../public/assets/images/about-us-page/about_section_1.webp';
import About_section_2 from '../../../public/assets/images/about-us-page/about_section_2.webp';
import Tia_banner from '../../../public/assets/images/about-us-page/tia-banner.webp';
import AboutHeroBg from '../../../public/assets/images/about-us-page/about-hero-bg.webp';
import TrustpilotBlackLogo from '../../../public/assets/images/Trustpilot_black.svg';
import GoogleReviewsLogo from '../../../public/assets/images/Google_Review.svg';
import { Subheading } from '@/components/Typography/Subheading';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { IconWithNameAndTextInfoProps, ContactUsBannerProps } from '@/@types/Contact';
import { PackageCheck } from 'lucide-react';
import { HorizontalLineWithContainer } from '@/components/Shared/HorizontalLine';
import { ContactUsBanner } from '@/components/ContactUsBanner';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { VerticalCartItem } from '@/components/Shared/VerticalCartItem';
import { FaceSmile, Globe, Server, TiaLogoIcon } from '@/components/Shared/Icons';
import { PromoVideoSection } from '@/components/PromoVideoSection';
import Link from 'next/link';
import Image from 'next/image';

export function AboutUsFeature() {
  const videoUrl = `https://static.freightrate.com/media/drive-download-20241002T190010Z-001/Video%203%20(1min%2045sec)/1_Min_45Sec_Video_(Final).mp4`;
  return (
    <>
      <PageMetaHead
        title="About Platform | Freight Rate"
        description="Empower your logistics with Freight Rate, the leading platform for quick and precise freight quote solutions."
        pagePath="about-us"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'About Us', item: 'https://freightrate.com/about-us/' },
          ]}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={AboutHeroBg}
        headingText={
          <>
            About <span className="text-yellow-400">Freight Rate</span>
          </>
        }
        description={'Your Strategic Logistics Partner'}
      />
      <PromoVideoSection
        videoUrl={videoUrl}
        featureAltDescription="About Platform - Empower your logistics with Freight Rate, the leading platform for quick and precise freight quote solutions."
      />

      <ContentSection
        infoCardsContent={[
          {
            title: 'LOGISTICS LEADERS',
            heading: 'Pioneering Logistics Solutions with Freight Rate',
            description:
              'At Freight Rate, we pride ourselves on being at the forefront of the logistics and transportation industry. For years, our name has been synonymous with trust and expertise in the global logistics sphere. Recognized by businesses worldwide, we stand as a testament to reliability and proficiency in freight management.',
          },
          {
            title: 'POWERHOUSE TEAM',
            heading: 'Expert Team, Tailored Services',
            description: (
              <>
                Our strength lies in{' '}
                <Link
                  className="hover:underline text-blue-600"
                  target="_blank"
                  href={'/about-us/editorial-team'}
                >
                  our team
                </Link>{' '}
                – a group of seasoned professionals with deep expertise in various aspects of
                logistics and transportation. From meticulous planning to seamless delivery, our
                team is equipped to handle the complexities of your shipping needs. We offer a
                comprehensive suite of services, ensuring every stage of your logistics journey is
                managed with precision and care.
              </>
            ),
          },
        ]}
      />
      <Section className="bg-gray-50">
        <Container>
          <ImageWithContent
            imageUrl={About_section_1}
            imageAlt="Our mission"
            headingWrapperClassName="gap-6"
            content={{
              heading: (
                <>
                  Our Mission:
                  <span className="block">Efficient, Swift, Secure</span>
                </>
              ),
              headingClassName: 'sm:text-4xl text-2xl',
              textContent: (
                <>
                  Our core mission is to ensure the efficient, swift, and secure movement of your
                  cargo across the globe. In the ever-evolving world of logistics, our approach is
                  dynamic, adapting to the unique needs of each business. <br /> <br />
                  We understand that no two shipments are the same, which is why we dedicate
                  ourselves to crafting individualized solutions that align with your specific
                  logistics requirements.
                </>
              ),
              textContentClassName: 'sm:text-xl',
            }}
          ></ImageWithContent>
        </Container>
      </Section>
      <WhyChooseFreightSection />
      <HorizontalLineWithContainer />
      <Section id="tia-membership">
        <Container>
          <ImageWithContent
            imageUrl={Tia_banner}
            imageAlt="Our Commitment to Quality and Ethics: Proud TIA Membership"
            headingWrapperClassName="gap-6"
            imageAbsoluteIcon={
              <>
                <div className="w-[140px] h-[140px] absolute top-4 right-4 sm:top-11 sm:right-11 rounded-full bg-white flex items-center justify-center flex-col gap-2.5 text-gray-900 font-medium text-lg leading-6">
                  <span>Member of</span>
                  <TiaLogoIcon />
                </div>
              </>
            }
            content={{
              heading: 'Our Commitment to Quality and Ethics: Proud TIA Membership',
              headingClassName: 'sm:text-3xl text-2xl',
              textContent: (
                <>
                  FreightRate is proud to be a member of the Transportation Intermediaries
                  Association (TIA)—the premier organization for third-party logistics companies in
                  North America. Being part of TIA is more than just an affiliation; it’s a
                  reflection of our dedication to upholding the highest standards of service,
                  integrity, and ethics in the freight brokerage and logistics industry.
                </>
              ),
            }}
          ></ImageWithContent>
        </Container>
      </Section>
      <Section>
        <Container>
          <ImageWithContent
            imageUrl={About_section_2}
            imageAlt="Join Us in Redefining Logistics"
            headingWrapperClassName="gap-6"
            reverse
            content={{
              heading: 'Join Us in Redefining Logistics',
              headingClassName: 'sm:text-3xl text-2xl',
              textContent: (
                <>
                  At Freight Rate, we are not just a service provider; we are your logistics ally.
                  Partner with us, and together we will drive your business towards greater
                  efficiency and reliability in logistics. <br /> <br />
                  Our commitment is to make your shipping experience seamless, cost-effective, and
                  perfectly aligned with your business goals.
                </>
              ),
            }}
          ></ImageWithContent>
        </Container>
      </Section>

      <Section className="sm:pt-20">
        <Container>
          <div className="flex flex-col items-center justify-center">
            <HeadingH2 className="mb-10 text-left sm:text-3xl">Review us on</HeadingH2>
            <div className="flex items-center max-w-[480px] justify-between md:gap-20 gap-7">
              <Link href="https://g.page/r/CaJ1KMSyuNBpEBM/review" target="_blank">
                <Image
                  src={GoogleReviewsLogo}
                  alt="Google Reviews Logo"
                  width={196}
                  height={88}
                  className="w-32 h-auto md:w-[196px] md:h-[88px]"
                />
              </Link>
              <Link href="https://www.trustpilot.com/evaluate/www.freightrate.com" target="_blank">
                <Image
                  src={TrustpilotBlackLogo}
                  alt="Trustpilot Logo"
                  width={204}
                  height={88}
                  className="w-32 h-auto md:w-[204px] md:h-[88px]"
                />
              </Link>
            </div>
          </div>
        </Container>
      </Section>
      <ContactUsBannerSection />
      <Footer />
    </>
  );
}

const WhyChooseFreightSection = () => {
  const logisticLeaderItems: IconWithNameAndTextInfoProps[] = [
    {
      icon: Globe,
      name: 'Global Reach, Local Expertise',
      description:
        'Our international network is complemented by local market knowledge, ensuring a perfect balance of global and regional logistics strategies.',
    },
    {
      icon: PackageCheck,
      name: 'Customized Freight Solutions',
      description:
        'From LTL to FTL, dry van to refrigerated freight, our solutions are as diverse as the businesses we serve.',
    },
    {
      icon: Server,
      name: 'Advanced Technology',
      description:
        'Leveraging cutting-edge technology, we provide real-time tracking, efficient freight rate comparisons, and seamless management of your shipments.',
    },
    {
      icon: FaceSmile,
      name: 'Unwavering Commitment to Service',
      description:
        'Our customer-first approach means we are always ready to go the extra mile to meet and exceed your expectations.',
    },
  ];

  return (
    <Section>
      <Container>
        <div className="grid lg:grid-cols-2 gap-16 max-w-[1112px] mx-auto">
          <div>
            <Subheading className="mb-4">LOGISTICS LEADERS</Subheading>
            <HeadingH2 className="mb-10 text-left sm:text-3xl">
              Why Choose <span className="block">Freight Rate</span>
            </HeadingH2>
            <Paragraph className="max-w-md">
              Choosing Freight Rate means partnering with a company that is committed to elevating
              your business logistics.
            </Paragraph>
          </div>
          <div className="grid gap-8">
            {logisticLeaderItems.map((logisticLeaderItem, index) => (
              <VerticalCartItem {...logisticLeaderItem} key={index} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
};

export const ContactUsBannerSection = () => {
  const bannerContent: ContactUsBannerProps = {
    heading: (
      <>
        Contact Us: <span className="sm:block">Your Logistics Journey Begins Here</span>
      </>
    ),
    description: (
      <>
        Ready to transform your logistics operations? Contact us today to discover how{' '}
        <span className="lg:block">
          Freight Rate can make a difference in your business. Let’s embark
        </span>{' '}
        on a journey of logistics excellence together.
      </>
    ),
    btnText: 'Get started',
  };
  return <ContactUsBanner {...bannerContent} />;
};
