import { SanityCarrierTemplatePage } from '@/@types/Sanity';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
interface RecognitionsAndAwardsProps {
  description: string;
  items: SanityCarrierTemplatePage['recognitionsAndAwards'];
}

export const RecognitionsAndAwards = ({ description, items }: RecognitionsAndAwardsProps) => {
  return (
    <>
      <Section>
        <Container>
          <div className="flex items-center justify-center flex-col max-w-[700px] mx-auto mb-16">
            <HeadingH2 className="mb-4">Recognitions and Awards</HeadingH2>
            <Paragraph className="text-center text-[18px]">{description}</Paragraph>
          </div>
          <div className="flex justify-center gap-12 flex-wrap">
            {items.map((item, index) => {
              return (
                <div
                  key={index}
                  className="flex flex-col items-center justify-start gap-5 max-w-[370px] text-center"
                >
                  {/* {item?.image && item?.alt && <SanityImage
                    asset={item.image}
                    alt={item.alt}
                    className="w-[124px] h-[124px]"
                    priority={true}
                  />} */}
                   
                  <div>
                    <div className="text-gray-900 text-xl leading-[30px] mb-3 font-semibold">
                      {item.title}
                    </div>
                    <div className="text-base text-[#B38217] font-semibold">{item.year}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>
    </>
  );
};
