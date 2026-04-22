import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Subheading } from '@/components/Typography/Subheading';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import LiraAva from '../../../../public/assets/images/lira-avatar.png';
import JordanAva from '../../../../public/assets/images/jordan-avatar.png';
import KeithAva from '../../../../public/assets/images/keith-avatar.png';
import Image from 'next/image';
import { HeadingH3 } from '@/components/Typography/HeadingH3';

import { Button } from '@/components/Shared/Button';
import { StarIcon } from '@/components/Shared/Icons';

export const CustomerStorySection = ({ hideButton }: { hideButton?: boolean }) => {
  const [activeTab, setActiveTab] = useState(0);
  const tabsContent = [
    {
      tabLink: {
        authorImage: LiraAva,
        authorName: 'Lisa R., Supply Chain Manager - Freight Rate customer review',
        authorRole: 'Operations Manager',
      },
      tabContent: {
        heading: 'Cost-Effectiveness',
        quote:
          "I was amazed at how much I could save on shipping costs using this platform. The detailed rate comparisons helped me find the most cost-effective options without compromising on quality or speed. It's incredible to see such significant savings with each shipment.",
      },
    },
    {
      tabLink: {
        authorImage: JordanAva,
        authorName: 'Jordan M.',
        authorRole: 'Small Business Owner',
      },
      tabContent: {
        heading: 'Time-Saving Features',
        quote: `As a small business owner, time is my most valuable asset. The instant freight quote feature on this platform has been a game-changer for me. I can now compare rates and book shipments in minutes, which used to take hours. It's streamlined my entire shipping process, allowing me to focus more on growing my business.`,
      },
    },
    {
      tabLink: {
        authorImage: KeithAva,
        authorName: 'Keith D.',
        authorRole: 'Logistics Coordinator',
      },
      tabContent: {
        heading: 'Customer Support',
        quote:
          'What stands out for me is the exceptional customer support. Whenever I had questions or needed assistance with a complex shipment, the team was always there, offering expert advice and personalized solutions. Their support has made logistics management far less daunting.',
      },
    },
  ];

  return (
    <>
      <Container>
        <div className="w-full h-px bg-gray-200"></div>
      </Container>
      <Section>
        <Container>
          <div className="w-full justify-between items-start inline-flex mb-16 flex-col lg:flex-row gap-6 lg:gap-0">
            <div className="max-w-[768px] flex-col justify-start items-start gap-5 inline-flex">
              <div>
                <Subheading className="mb-3"> CUSTOMER SUCCESS STORIES</Subheading>
                <HeadingH2>
                  Real Stories, Real Success:
                  <span className="block"> Our Clients Freight Quote Journeys</span>
                </HeadingH2>
              </div>
              <Paragraph>
                Discover how businesses like yours have transformed their shipping processes with
                our freight quote services. Real stories of efficiency, cost savings, and logistics
                triumphs.
              </Paragraph>
            </div>
            {!hideButton && (
              <div className="justify-start items-start flex">
                <Button variant={'tertiary'} href="/case-studies" size={'md'}>
                  View more
                </Button>
              </div>
            )}
          </div>
          <div className="w-full justify-start items-start lg:gap-44 md:gap-10 inline-flex md:flex-row flex-col ">
            <div className="lg:w-[448px]  md:w-[45vw] w-full flex-col justify-center items-center gap-4 inline-flex">
              {tabsContent.map((tabContentItem, index) => {
                const { tabLink } = tabContentItem;
                return (
                  <div
                    className={cn(
                      'w-full p-6 rounded-xl flex-col justify-start items-start gap-10 flex hover:bg-gray-50 cursor-pointer',
                      activeTab === index ? 'bg-white shadow-lg' : '',
                    )}
                    key={index}
                    onClick={() => setActiveTab(index)}
                  >
                    <div className="self-stretch h-10 flex-col justify-start items-start gap-5 flex">
                      <div className="justify-start items-center gap-3 inline-flex">
                        <Image
                          placeholder="blur"
                          src={tabLink.authorImage}
                          alt={tabLink.authorName}
                          className="w-10 h-10 rounded-full"
                        ></Image>

                        <div className="flex-col justify-start items-start inline-flex">
                          <div className="text-gray-700 text-sm font-semibold  leading-tight">
                            {tabLink.authorName}
                          </div>
                          <div className="text-gray-600 text-sm font-normal  leading-tight">
                            {tabLink.authorRole}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="grow shrink md:basis-0 relative md:h-[200px] h-[250px] w-full mt-8 md:mt-0">
              <div className="absolute w-full h-full">
                {tabsContent.map((tabContentItem, index) => {
                  const { tabContent } = tabContentItem;
                  return (
                    <div
                      className={cn(
                        'absolute top-0 left-0 flex-col inline-flex justify-start items-start gap-12 bg-white transition-all duration-500',
                        activeTab === index ? 'inline-flex ' : 'hidden',
                      )}
                      key={index}
                    >
                      <div className="self-stretch flex-col justify-start items-start gap-4 flex">
                        <HeadingH3 className="text-2xl font-bold">{tabContent.heading}</HeadingH3>

                        <div className="justify-start items-center gap-1 inline-flex">
                          <StarIcon className="w-5 h-5 text-yellow-400" />
                          <StarIcon className="w-5 h-5 text-yellow-400" />
                          <StarIcon className="w-5 h-5 text-yellow-400" />
                          <StarIcon className="w-5 h-5 text-yellow-400" />
                          <StarIcon className="w-5 h-5 text-yellow-400" />
                        </div>
                      </div>
                      <Paragraph className="text-gray-900"> {tabContent.quote}</Paragraph>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
};
