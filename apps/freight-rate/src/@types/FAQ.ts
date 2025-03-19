export type FAQSectionProps = {
  heading: string;
  id: string;
  faqList: FAQList[];
};
type FAQList = {
  question: string;
  answer: string;
};
