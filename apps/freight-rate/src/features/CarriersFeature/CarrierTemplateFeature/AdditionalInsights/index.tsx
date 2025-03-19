import { SanityCarrier, SanityCarrierTemplatePage } from '@/@types/Sanity';
import { SanityImage } from '@/components/Shared/SanityImage';
import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { Fragment, useState } from 'react';
import { Button } from '@/components/Shared/Button';
import { cn } from '@/lib/utils';
import { Paragraph } from '@/components/Typography/Paragraph';
import { HeadingH2 } from '@/components/Typography/HeadingH2';

export const AdditionalInsights = ({
  h2,
  items,
  image,
  imageAlt,
}: {
  h2: string;
  items: SanityCarrierTemplatePage['additionalInsights'];
  image: SanityCarrier['additionalInsightsImage'];
  imageAlt: string;
}) => {
  const [current, setCurrent] = useState(0);
  return (
    <>
      <Section>
        <Container>
          <div className="flex items-start lg:items-center lg:justify-between flex-col lg:flex-row mb-10 gap-4 ">
            <HeadingH2 className="text-3xl">{h2}</HeadingH2>
            <Button variant={'tertiary'} size={'md'} className="rounded-lg">
              Get a quote
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="lg:py-[49px] py-8">
              <div className="flex flex-col gap-4 pl-7 relative">
                <div className="absolute left-0 h-full w-1 rounded-md bg-[#1018281A]/10"></div>

                {items.length &&
                  items.map((item, index) => {
                    return (
                      <Fragment key={index}>
                        <div
                          className={cn(
                            'py-3 px-8 border-[2px] border-transparent rounded-2xl max-w-[516px] relative',
                            current === index && 'border-[#F3C04C] shadow-md py-8',
                          )}
                        >
                          {current === index && (
                            <div className="absolute  h-[85%] -top-px -left-[29.5px] w-1 rounded-md bg-[#101828]"></div>
                          )}
                          <button
                            className={cn(
                              'cursor-pointer text-2xl font-medium text-left',
                              current === index && 'text-2xl lg:text-3xl font-semibold',
                            )}
                            onClick={() => {
                              setCurrent(index);
                            }}
                          >
                            {item.title}
                          </button>
                          {current === index && (
                            <Paragraph className="pt-4">{item.description}</Paragraph>
                          )}
                        </div>
                      </Fragment>
                    );
                  })}
              </div>
            </div>

            <SanityImage
              sizes="(max-width: 992px) 100vw"
              className="xl:min-w-[576px] lg:max-w-[576px] lg:max-h-[572px] lg:w-[42vw] lg:h-[39.7vw] w-full rounded-3xl object-cover"
              asset={image.asset}
              alt={imageAlt}
            />
          </div>
        </Container>
      </Section>
    </>
  );
};
