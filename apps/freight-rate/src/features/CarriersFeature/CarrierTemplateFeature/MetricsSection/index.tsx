import { SanityRichText as SanityRichTextInterface } from '@/@types/Sanity';
import { Container } from '@/components/Shared/Container';
import { HeartHand, MarkerPin } from '@/components/Shared/Icons';
import { PortableRichText } from '@/components/Shared/PortableRichText';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
interface MetricsSectionProps {
  claimsConditionsDescription: SanityRichTextInterface;
  ratesInformationDescription: SanityRichTextInterface;
}

export const MetricsSection = ({
  claimsConditionsDescription,
  ratesInformationDescription,
}: MetricsSectionProps) => {
  return (
    <>
      <Section>
        <Container>
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="p-8 md:p-16 bg-[#1D2939] rounded-2xl flex gap-5 items-start md:flex-row flex-col">
              <div className="rounded-full bg-[#364152] flex items-center justify-center min-w-12 w-12 h-12">
                <HeartHand className="w-6 h-6 text-[#F9C42E]" />
              </div>
              <div>
                <HeadingH2 className="text-white sm:text-3xl leading-[38px]">
                  Claims Conditions
                </HeadingH2>
                <div className="mt-1">
                  <PortableRichText
                    paragraphClassName="text-white"
                    value={claimsConditionsDescription}
                  />
                </div>
              </div>
            </div>
            <div className="p-8 md:p-16 bg-[#1D2939] rounded-2xl flex gap-5 items-start md:flex-row flex-col">
              <div className="rounded-full bg-[#364152] flex items-center justify-center min-w-12 w-12 h-12">
                <MarkerPin className="w-6 h-6 text-[#F9C42E]" />
              </div>
              <div>
                <HeadingH2 className="text-white sm:text-3xl leading-[38px]">
                  Rates Information
                </HeadingH2>
                <div className="mt-1">
                  <PortableRichText
                    paragraphClassName="text-white"
                    value={ratesInformationDescription}
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
};
