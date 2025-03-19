import { IconWithNameAndTextInfoProps } from '@/@types/Contact';
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
import { FeatureIconWrapper } from '@/components/Shared/FeatureIconWrapper';
import { Clock } from 'lucide-react';
import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Marker as MarkerIcon } from '@/components/Shared/Icons';

export const ContactMapSection = () => {
  const visitUsInfo: IconWithNameAndTextInfoProps[] = [
    {
      icon: MarkerIcon,
      name: '19201 Cranwood Pkwy',
      description: 'Warrensville Heights, OH 44128',
    },
    {
      icon: Clock,
      name: 'Office Hours',
      description: 'Mon-Fri from 8am to 5pm.',
    },
  ];
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: ['places'],
  });

  return (
    <Section className="pb-0">
      <Container>
        <div className="grid md:grid-cols-2 gap-24">
          <div className="flex flex-col gap-5">
            <HeadingH2 className="text-left">Visit Us</HeadingH2>
            <div>
              <Paragraph className="mb-4">
                Our doors are always open for clients who prefer face-to-face consultations.
              </Paragraph>
              <Paragraph>
                Find the easiest route to our office for a personal meeting with our logistics
                experts.
              </Paragraph>
            </div>
          </div>
          <div className="flex flex-col gap-8">
            {visitUsInfo.map((visitUsInfoItem, index) => {
              const Icon = visitUsInfoItem.icon;
              return (
                <div className="justify-start items-start gap-4 inline-flex" key={index}>
                  <FeatureIconWrapper>
                    <Icon className="w-6 h-6 text-white" />
                  </FeatureIconWrapper>

                  <div className="grow shrink basis-0 flex-col justify-start items-start gap-5 inline-flex">
                    <div className="self-stretch pt-2.5 flex-col justify-start items-start gap-2 flex">
                      <div className="self-stretch text-gray-900 text-xl font-semibold leading-[30px]">
                        {visitUsInfoItem.name}
                      </div>
                      <div className="self-stretch text-slate-600 text-base font-normal leading-normal">
                        {visitUsInfoItem.description}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {isLoaded && (
          <GoogleMap
            zoom={10}
            center={{ lat: 41.4395495, lng: -81.5446872 }}
            mapContainerClassName="w-full h-[516px] mt-16 contact-page"
            mapContainerStyle={{
              WebkitBackfaceVisibility: 'hidden',
              WebkitTransform: 'translate3d(0, 0, 0)',
            }}
          >
            <Marker position={{ lat: 41.4395495, lng: -81.5446872 }} />
          </GoogleMap>
        )}
        <div className="sm:mt-[95px] mt-[63px] w-full h-px bg-gray-200 "></div>
      </Container>
    </Section>
  );
};
