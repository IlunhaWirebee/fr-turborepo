import { CarrierTemplateFeature } from '@/features/CarriersFeature/CarrierTemplateFeature';
import { sanityClient } from '../../../../sanity/sanity-utils';
import { groq } from 'next-sanity';
import { SanityCarrierTemplatePage } from '@/@types/Sanity';

export async function getServerSideProps({ params }) {
  const slug = params.slug;

  const data: SanityCarrierTemplatePage[] =
    // @ts-ignore
    await sanityClient.fetch(groq`*[_type == "carriers" && slug.current == "${slug}"]{ 
       ...,
      carrierService[]->,
      additionalInsights[]->,
      howItWorks[]->,
      recognitionsAndAwards[]->,
      whyChoose[]->,
      benefits[]->, 
      faqs[]->,
    }`);

  if (!data || data.length === 0) {
    return {
      notFound: true,
    };
  }

  if (!data[0].isReadyToPublishPage) {
    return {
      notFound: true,
    };
  }

  return { props: { data: data[0] } };
}

export default function Carrier({ data }) {
  return <CarrierTemplateFeature data={data} />;
}
