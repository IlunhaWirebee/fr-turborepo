import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { HeadingH2 } from '../Typography/HeadingH2';
import { HeadingH4 } from '../Typography/HeadingH4';
import { Paragraph } from '../Typography/Paragraph';

export type FaqItem = {
  question: string;
  answer: string;
};
export const FAQSection = ({
  faqList,
  heading = 'FAQs',
}: {
  faqList: FaqItem[];
  heading?: string;
}) => {
  return (
    <Section className="bg-gray-50">
      <Container>
        <div className="flex flex-col gap-16 max-w-3xl mx-auto">
          <HeadingH2 className="text-center">{heading}</HeadingH2>
          <div>
            {faqList.map((faqListItem) => {
              return <FAQItem {...faqListItem} key={faqListItem.question} />;
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
};

const FAQItem = ({ question, answer }: FaqItem) => {
  return (
    <div className="py-8 first:pt-0 last:pb-0 last:border-none border-b border-gray-200 flex flex-col gap-2">
      <HeadingH4 className="font-medium">{question}</HeadingH4>
      <Paragraph>{answer}</Paragraph>
    </div>
  );
};
