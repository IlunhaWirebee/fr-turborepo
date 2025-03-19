import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { SanityCarrier } from '@/@types/Sanity';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { SanityImage } from '@/components/Shared/SanityImage';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { HowItWorksListItem } from '@/components/Shared/HowItWorksListItem';
import { TextWithCheckIcon } from '@/components/Typography/TextWithCheckIcon';
import { Button } from '@/components/Shared/Button';
import Link from 'next/link';

export const TopCarriers = ({ allCarriers }: { allCarriers: SanityCarrier[] }) => {
  const topCarriers = allCarriers.filter((carrier) => carrier.isInTopCarriers);
  return (
    <Section>
      <Container>
        <div className="flex items-center justify-center flex-col">
          <HeadingH2 className="mb-10">Top carriers</HeadingH2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-x-8 md:gap-y-24">
            {topCarriers.map((carrier) => (
              <CarrierGridItem key={carrier._id} carrier={carrier} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
};

const CarrierGridItem = ({ carrier }: { carrier: SanityCarrier }) => {
  const servicesString = carrier.carrierService.map((service) => service.shortName).join(', ');
  return (
    <div className="flex flex-col gap-6 justify-between h-full">
      <div className="flex flex-col gap-6">
        <Link
          href={`/carriers/${carrier.slug.current}`}
          className="bg-gray-50 rounded-3xl hover:bg-gray-100 transition-all"
        >
          <div className="h-[200px]  flex items-center justify-center">
            <SanityImage
              asset={carrier.logo}
              alt={carrier.logoAlt}
              className={'lg:min-w-[54px]'}
              priority={true}
            />
          </div>
        </Link>
        <div>
          <HeadingH3 className="leading-[30px] text-left mb-6">{carrier.title}</HeadingH3>

          <div className="flex flex-col gap-4">
            <TextWithCheckIcon className="items-start">
              <HowItWorksListItem type="Services:" mainText={servicesString} />,
            </TextWithCheckIcon>
            <TextWithCheckIcon className="items-start">
              <HowItWorksListItem type="Key features:" mainText={carrier.keyFeaturesString} />,
            </TextWithCheckIcon>
          </div>
        </div>
      </div>
      <div>
        <Button
          href={`/get-a-quote`}
          variant={'tertiary'}
          className="w-auto px-[18px] text-base leading-6 h-auto"
        >
          Get a quote
        </Button>
      </div>
    </div>
  );
};
