import { SanityCarrier } from '@/@types/Sanity';
import { CarriersFeature } from '@/features/CarriersFeature';
import { sanityClient } from '../../../sanity/sanity-utils';
import { groq } from 'next-sanity';

export async function getServerSideProps() {
  // @ts-ignore
  const carriersData = await sanityClient.fetch(groq`
    *[_type == "carriers"] {
      ...,
      carrierService[]->
    }
    | order(carriersPageOrder asc)
  `);

  return {
    props: {
      carriersData,
    },
  };
}

export default function Carriers({ carriersData }: { carriersData: SanityCarrier[] }) {
  return <CarriersFeature carriersData={carriersData} />;
}
