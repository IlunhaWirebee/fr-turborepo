import { SanityCarrierTemplatePage } from '@/@types/Sanity';
import { Header } from '@/components/Header';
import { HeroSectionForSanityData } from '@/components/HeroSection';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { SanityImage } from '@/components/Shared/SanityImage';
import { urlFor } from '../../../../sanity/sanity-utils';
import { CarrierContact } from '../CarrierContact';
import { Footer } from '@/components/Footer';
import { BenefitsCarrierSection } from '../BenefitsCarrierSection';
import { HowItWorksCarrierSection } from '../HowItWorksCarrierSection';
import { PortableRichText } from '@/components/Shared/PortableRichText';
import { TwoColumnGridWithSanityImage } from '@/components/Shared/ImageWithContent';
import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { TextWithCheckIcon } from '@/components/Typography/TextWithCheckIcon';
import { HowItWorksListItem } from '@/components/Shared/HowItWorksListItem';
import { ContactUsBanner } from '@/components/ContactUsBanner';
import { AdditionalInsights } from './AdditionalInsights';
import { KeyServicesSection } from './KeyServicesSection';
import { MetricsSection } from './MetricsSection';
import { RecognitionsAndAwards } from './RecognitionsAndAwards';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { FAQSection } from '@/components/FAQSection';

export const CarrierTemplateFeature = ({ data }: { data: SanityCarrierTemplatePage }) => {
  const ogImageUrl = data?.ogImage && urlFor(data?.ogImage).width(400).url();

  return (
    <>
      <PageMetaHead
        title={data.seoTitle ? data.seoTitle : `${data.title} | Freight Rate`}
        description={
          data.seoDesc
            ? data.seoDesc
            : 'Streamline logistics with Our Freight Rate: Fast, accurate, and user-friendly platform for all your shipping needs.'
        }
        pagePath={`carriers/${data.slug.current}`}
        ogImage={ogImageUrl}
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Carriers', item: 'https://freightrate.com/carriers/' },
            { name: data.title, item: `https://freightrate.com/carriers/${data.slug.current}/` },
          ]}
        />
        {data.customSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: data.customSchema }}
          />
        )}
      </PageMetaHead>
      <Header isFixed />
      <HeroSectionForSanityData
        sanityHeroBgImage={
          <SanityImage
            asset={data.mainImage.asset}
            alt={data.mainImageAlt}
            className={
              'absolute w-auto 2xl:min-h-[27vw] h-full max-w-none -translate-x-[67%] lg:-translate-x-1/2 left-1/2 xl:w-full xl:object-cover'
            }
            priority={true}
            sizes="(max-width: 480px) 500px, (max-width: 768px) 800px, (max-width: 992px) 1280px"
          />
        }
        imageWrapperClassName="2xl:min-h-[26vw] min-h-[460px]"
        headingText={<>{data.title}</>}
        description={
          <>
            <HeadingH2 className="sm:text-lg text-[#D0D5DD] font-normal">
              {data.descriptionH2}
            </HeadingH2>
          </>
        }
      />
      <Section>
        <Container>
          <TwoColumnGridWithSanityImage
            imageAlt={data.overviewImageAlt}
            imageUrl={data.overviewImage}
            reverse
          >
            <HeadingH3 className="text-3xl mb-8 text-left">{data.overviewH3}</HeadingH3>
            <div className="max-w-[492px]">
              <PortableRichText
                value={data.overview}
                paragraphClassName="text-[##475467]"
              ></PortableRichText>
            </div>
          </TwoColumnGridWithSanityImage>
        </Container>
      </Section>
      <Section>
        <Container>
          <TwoColumnGridWithSanityImage
            imageAlt={data.whyChooseImageAlt}
            imageUrl={data.whyChooseImage}
          >
            <HeadingH3 className="text-3xl mb-8 text-left">{data.whyChooseH3}</HeadingH3>
            <div className="max-w-[544px]">
              <div className="flex flex-col gap-4">
                {data.whyChoose.map((item, index) => (
                  <TextWithCheckIcon key={index} className="items-start">
                    <HowItWorksListItem type={item.title} mainText={item.description} />
                  </TextWithCheckIcon>
                ))}
              </div>
            </div>
          </TwoColumnGridWithSanityImage>
        </Container>
      </Section>
      <KeyServicesSection h3={data.carrierServiceH3} items={data.carrierService} />

      <HowItWorksCarrierSection
        image={data.howItWorksImage.asset}
        isSanityImage
        imageAlt={data.howItWorksImageAlt}
        headingH2={data.howItWorksH2}
        description={data.howItWorksDescription}
        items={[
          {
            title: data.howItWorks[0].title,
            description: data.howItWorks[0].description,
          },
          {
            title: data.howItWorks[1].title,
            description: data.howItWorks[1].description,
          },
          {
            title: data.howItWorks[2].title,
            description: data.howItWorks[2].description,
          },
        ]}
      />
      <BenefitsCarrierSection
        headingH3={data.benefitsH3}
        items={[
          {
            description: data.benefits[0].description,
          },
          {
            description: data.benefits[1].description,
          },
          {
            description: data.benefits[2].description,
          },
          {
            description: data.benefits[3].description,
          },
        ]}
      />
      <AdditionalInsights
        items={data.additionalInsights}
        h2={'Additional Insights from FreightRate'}
        image={data.additionalInsightsImage}
        imageAlt={data.addInsImageAlt}
      />
      <MetricsSection
        claimsConditionsDescription={data.claimsConditionsDescription}
        ratesInformationDescription={data.ratesInformationDescription}
      />

      <CarrierContact
        email={data.email}
        description={data.contactDescription}
        address={
          <>
            <PortableRichText
              value={data.address}
              paragraphClassName="text-base font-semibold text-[#B38217]"
            />
          </>
        }
        phone={data.phone}
        website={data.website}
        websiteName={data.websiteName}
      />
      <FAQSection faqList={data?.faqs} />
      <ContactUsBanner
        heading={data.lastBannerHeading}
        description={data.lastBannerDescription}
        btnText="Get a quote"
        link="/get-a-quote"
      />
      <RecognitionsAndAwards
        description={data.recognitionsAndAwardsDescription}
        items={data.recognitionsAndAwards}
      />

      <Footer />
    </>
  );
};
