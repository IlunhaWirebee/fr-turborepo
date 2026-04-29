import {
  ContactInfoItemProps,
  IconWithNameAndTextInfoProps,
  ContactUsBannerProps,
} from '@/@types/Contact';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Phone } from 'lucide-react';
import Image from 'next/image';
import LogisticExpertBannerImage from '../../../public/assets/images/experts-avatar-group.webp';
import ContactHeroImage from '../../../public/assets/images/contact-page/contact-hero-bg.webp';
import { Link } from 'react-scroll';
import { ContactUsBanner } from '@/components/ContactUsBanner';
import { HeartHand, Mail_01, Marker, MarkerPin } from '@/components/Shared/Icons';
import { Button } from '@/components/Shared/Button';
import dynamic from 'next/dynamic';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';

const ContactMapSection = dynamic(
  () => import('./ContactMapSection').then((comp) => comp.ContactMapSection),
  {
    loading: () => <p>Loading...</p>,
  },
);
const ContactFormSection = dynamic(
  () => import('./ContactFormSection').then((comp) => comp.ContactFormSection),
  {
    loading: () => <p>Loading...</p>,
  },
);

export function ContactFeature() {
  return (
    <>
      <PageMetaHead
        title="Contact | Freight Rate"
        description="Contact Freight Rate today for personalized assistance and expert solutions in freight shipping."
        pagePath="contact"
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Contact', item: 'https://freightrate.com/contact/' },
          ]}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={ContactHeroImage}
        headingText={
          <>
            Contact <span className="text-yellow-400">Freight Rate</span>
          </>
        }
        description={<>Get in Touch with Our Expert Team</>}
      />
      <ContactInfoSection />
      <MetricsSection />
      <ContactFormSection />
      <ContactMapSection />
      <LogisticExpertBannerSection />
      <ContactUsBannerSection />
      <Footer />
    </>
  );
}

const ContactInfoSection = () => {
  const contactInfoItems: ContactInfoItemProps[] = [
    {
      icon: Phone,
      name: 'Phone',
      description: (
        <>
          Reach out to our team for{' '}
          <span className="block">immediate assistance and expert advice.</span>
        </>
      ),
      link: <a href="tel:+12168206400">(216) 820-6400</a>,
    },

    {
      icon: Mail_01,
      name: 'Email',

      description: (
        <>
          Send us your inquiries, and we’ll respond{' '}
          <span className="block">with detailed information tailored to your needs.</span>
        </>
      ),
      link: <a href="mailto:info@freightrate.com">info@freightrate.com</a>,
    },
    {
      icon: Marker,
      name: 'Office',

      description: (
        <>
          Find our office locations worldwide,{' '}
          <span className="block">ensuring local support no matter where you are.</span>
        </>
      ),
      link: (
        <a href="https://maps.app.goo.gl/cyisTfdQVQJAxVmC9" target="_blank">
          19201 Cranwood Pkwy, Warrensville Heights, <br />
          OH 44128
        </a>
      ),
    },
  ];
  return (
    <Section>
      <Container>
        <div>
          <HeadingH2 className="text-center">Contact Information</HeadingH2>
          <div className="grid lg:grid-cols-3 gap-8 mt-[60px]">
            {contactInfoItems.map((contactInfoItem) => {
              return <ContactInfoItem key={contactInfoItem.name} {...contactInfoItem} />;
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
};

const ContactInfoItem = ({ icon, name, description, link }: ContactInfoItemProps) => {
  const Icon = icon;
  return (
    <div className="flex-col justify-start items-center gap-5 flex">
      <div className="flex-col justify-start items-center gap-4 inline-flex">
        <div className="w-[52px] h-[52px] relative bg-orange-50 rounded-[28px] border-8 border-orange-100 flex items-center justify-center">
          <Icon className="w-6 h-6 text-golden-500" />
        </div>
        <div className="self-stretch flex-col justify-start items-center gap-2 flex">
          <HeadingH3>{name}</HeadingH3>
          <Paragraph className="text-center">{description}</Paragraph>
        </div>
      </div>

      <div className="text-center text-golden-700 hover:text-golden-600 active:text-golden-700 text-base font-semibold">
        {link}
      </div>
    </div>
  );
};
const MetricsSection = () => {
  const contactMetrics: IconWithNameAndTextInfoProps[] = [
    {
      icon: HeartHand,
      name: 'Ready to Assist',
      description:
        'Our experienced team is on standby to support your logistics needs, offering personalized solutions for your specific shipping requirements.',
    },
    {
      icon: MarkerPin,
      name: 'Global Reach, Local Insight',
      description:
        "With expertise spanning across global and local markets, we're equipped to handle your queries with the utmost professionalism.",
    },
  ];
  return (
    <Section>
      <Container>
        <div className="grid lg:grid-cols-2 gap-8">
          {contactMetrics.map((contactMetricsItem, index) => {
            return <ContactMetricsItem key={index} {...contactMetricsItem} />;
          })}
        </div>
      </Container>
    </Section>
  );
};

const ContactMetricsItem = ({ icon, name, description }: IconWithNameAndTextInfoProps) => {
  const Icon = icon;
  return (
    <div className="justify-start md:items-start items-center gap-5 flex sm:p-16 p-8 md:flex-row flex-col rounded-2xl bg-gray-800">
      <div className="relative bg-gray-700 rounded-full flex items-center justify-center w-12 h-12 min-w-[48px]">
        <Icon className="w-6 h-6 text-golden-500" />
      </div>

      <div className="self-stretch flex-col justify-start md:items-start items-center gap-1 flex ">
        <HeadingH3 className="text-white md:text-left text-center md:text-3xl md:leaning-[38px] text-2xl">
          {name}
        </HeadingH3>
        <Paragraph className="text-white text-center md:text-left">{description}</Paragraph>
      </div>
    </div>
  );
};

const LogisticExpertBannerSection = () => {
  return (
    <Section>
      <Container>
        <div className="rounded-2xl bg-gray-50 p-8 flex flex-col gap-8 justify-center items-center">
          <Image
            placeholder="blur"
            src={LogisticExpertBannerImage}
            alt="Logistic experts"
            className="max-w-[120px]"
          />
          <div className="flex flex-col gap-2">
            <HeadingH2 className="text-center text-xl sm:text-xl sm:leading-[30px]">
              We're Here to Help
            </HeadingH2>
            <Paragraph className="text-center text-lg max-w-3xl">
              At Freight Rate, your logistics challenges are our priority. Whether you have a
              question, need a freight quote, or require expert guidance, our team is ready to
              provide you with the solutions you need to keep your business moving forward.
            </Paragraph>
          </div>
          <Link to={'contact-form'} spy={true} smooth={true} offset={-40} delay={0} duration={500}>
            <Button variant={'tertiary'} size={'md'}>
              Talk to logistics experts
            </Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
};

const ContactUsBannerSection = () => {
  const bannerContent: ContactUsBannerProps = {
    heading: 'Contact  Us Today ',
    description:
      'To start a conversation about how we can make your logistics more efficient and reliable',
    btnText: 'Get started',
  };
  return <ContactUsBanner {...bannerContent} />;
};
