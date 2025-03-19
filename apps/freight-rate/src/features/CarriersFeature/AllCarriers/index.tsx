import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { SanityCarrier } from '@/@types/Sanity';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import Link from 'next/link';

export const AllCarriers = ({ allCarriers }: { allCarriers: SanityCarrier[] }) => {
  return (
    <Section>
      <Container>
        <div className="flex items-start gap-8 lg:gap-20 md:flex-row flex-col">
          <HeadingH2 className="min-w-[200px]">All carriers</HeadingH2>
          <div className="flex flex-wrap gap-4">
            {allCarriers.map((carrier) => (
              <AllCarrierItem key={carrier._id} carrier={carrier} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
};

const AllCarrierItem = ({ carrier }: { carrier: SanityCarrier }) => {
  const haveTemplatePage = carrier.isReadyToPublishPage;
  return (
    <>
      {haveTemplatePage ? (
        <Link href={`/carriers/${carrier.slug.current}`}>
          <div className="bg-[#F2F4F7] rounded-[100px] overflow-hidden">
            <HeadingH3 className="leading-[30px] px-5 py-3 hover:text-white hover:bg-purple-700 transition-all duration-300 active:bg-purple-500">
              {carrier.title}
            </HeadingH3>
          </div>
        </Link>
      ) : (
        <div className="bg-[#F2F4F7] rounded-[100px] px-3 py-5">
          <HeadingH3 className="leading-[30px]">{carrier.title}</HeadingH3>
        </div>
      )}
    </>
  );
};
