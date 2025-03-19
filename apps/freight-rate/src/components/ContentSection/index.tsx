import { InfoCardProps } from '@/@types/main';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Subheading } from '@/components/Typography/Subheading';

export const ContentSection = ({ infoCardsContent }: { infoCardsContent: InfoCardProps[] }) => {
  return (
    <Section>
      <Container>
        <div className="grid lg:grid-cols-2 gap-12">
          {infoCardsContent.map((infoCardsItem, index) => {
            return <InfoCard {...infoCardsItem} key={index} />;
          })}
        </div>
      </Container>
    </Section>
  );
};

const InfoCard = ({ title, heading, description }: InfoCardProps) => {
  return (
    <div className="sm:p-16 p-8 bg-gray-50 rounded-2xl justify-between items-start inline-flex">
      <div className="grow shrink basis-0 flex-col justify-start items-start gap-10 inline-flex">
        <div className="self-stretch flex-col justify-start items-start gap-3 flex">
          <Subheading className="">{title}</Subheading>
          <HeadingH3 className="sm:text-3xl sm:leading-[38px] text-2xl text-left">
            {heading}
          </HeadingH3>
        </div>
        <div className="self-stretch flex-col justify-start items-start flex">
          <Paragraph className="text-gray-600">{description}</Paragraph>
        </div>
      </div>
    </div>
  );
};
