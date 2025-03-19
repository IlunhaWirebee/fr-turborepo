import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Link } from 'react-scroll';
import { Button } from '@/components/Shared/Button';

export const GetStartedSection = () => {
  return (
    <Section className="bg-gray-50">
      <Container>
        <div className="flex-col justify-start items-center gap-10 flex">
          <div>
            <HeadingH2 className="text-center"> Ready To Get Started? Contact Us Today!</HeadingH2>
            <Paragraph className="text-center text-slate-600 mt-5">
              Don't waste any more time and entrust your logistics needs to the professionals.
            </Paragraph>
          </div>

          <Link to={'hero'} spy={true} smooth={true} offset={-40} delay={0} duration={500}>
            <Button variant={'tertiary'} size={'md'}>
              Get started
            </Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
};
