import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import Image, { StaticImageData } from 'next/image';
import { ReactNode } from 'react';
type HowServiceWorksSectionProps = {
  heading: string;
  firstParagraphText: ReactNode;
  secondParagraphText: ReactNode;
  bannerImage: StaticImageData;
  sectionClassName?: string;
};

export const HowServiceWorksSection = ({
  heading,
  firstParagraphText,
  secondParagraphText,
  bannerImage,
  sectionClassName,
}: HowServiceWorksSectionProps) => {
  return (
    <Section className={sectionClassName}>
      <Container>
        <div className="flex flex-col gap-16">
          <div className="flex flex-col gap-5">
            <HeadingH2>{heading}</HeadingH2>
            <div className="grid lg:grid-cols-2 gap-5">
              <Paragraph>{firstParagraphText}</Paragraph>
              <Paragraph>{secondParagraphText}</Paragraph>
            </div>
          </div>
          <Image
            placeholder="blur"
            src={bannerImage}
            className="rounded-3xl object-cover"
            width={1440}
            height={450}
            alt="how it works"
          />
        </div>
      </Container>
    </Section>
  );
};
