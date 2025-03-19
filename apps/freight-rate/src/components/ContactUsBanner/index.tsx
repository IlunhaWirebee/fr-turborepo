import { ContactUsBannerProps } from '@/@types/Contact';
import { Section } from '../Shared/Section';
import { Container } from '../Shared/Container';
import { HeadingH2 } from '../Typography/HeadingH2';
import { Paragraph } from '../Typography/Paragraph';
import { Link } from 'react-scroll';
import { Button } from '@/components/Shared/Button';
import NextLink from 'next/link';

export const ContactUsBanner = ({
  heading,
  description,
  btnText,
  link,
  btnClassName,
}: ContactUsBannerProps) => {
  return (
    <Section>
      <Container>
        <div className="rounded-2xl bg-gray-800 sm:p-16 p-8 flex flex-col gap-8 justify-center items-center">
          <div className="flex flex-col gap-5 items-center mx-w-3xl">
            <HeadingH2 className="text-white text-center">{heading}</HeadingH2>
            <Paragraph className="text-center text-lg max-w-3xl text-gray-200">
              {description}
            </Paragraph>
          </div>
          {link ? (
            <NextLink href={link} passHref>
              <Button variant={'tertiary'} size={'md'} className={btnClassName}>
                {btnText}
              </Button>
            </NextLink>
          ) : (
            <Link to={'hero'} spy={true} smooth={true} offset={-40} delay={0} duration={500}>
              <Button variant={'tertiary'} size={'md'} className={btnClassName}>
                {btnText}
              </Button>
            </Link>
          )}
        </div>
      </Container>
    </Section>
  );
};
