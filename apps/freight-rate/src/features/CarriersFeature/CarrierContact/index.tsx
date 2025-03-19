import { Container } from '@/components/Shared/Container';
import { FeatureIconWrapper } from '@/components/Shared/FeatureIconWrapper';
import { Marker, MessageChatCircle } from '@/components/Shared/Icons';
import { Section } from '@/components/Shared/Section';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Phone } from 'lucide-react';
import Link from 'next/link';
import { ReactNode } from 'react';

interface CarrierContactProps {
  description: string;
  email: string;
  address: string | ReactNode;
  phone: string;
  website?: string;
  websiteName?: string;
}

export const CarrierContact = ({
  description,
  email,
  address,
  phone,
  website,
  websiteName,
}: CarrierContactProps) => {
  return (
    <Section>
      <Container>
        <div className="flex items-center justify-center flex-col">
          <HeadingH2 className="mb-4">Contact Information</HeadingH2>
          <Paragraph className="text-center">{description}</Paragraph>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-x-8 w-full mt-16">
            <div className="p-6 flex flex-col gap-16 bg-gray-50 rounded-2xl">
              <FeatureIconWrapper>
                <MessageChatCircle className="w-6 h-6 text-white" />
              </FeatureIconWrapper>

              <div>
                <Paragraph className="text-xl font-semibold text-left mb-5 text-gray-900">
                  Email
                </Paragraph>
                <Link href={`mailto:${email}`} className="text-base font-semibold text-[#B38217]">
                  {email}
                </Link>
              </div>
            </div>
            <div className="p-6 flex flex-col gap-16 bg-gray-50 rounded-2xl">
              <FeatureIconWrapper>
                <Marker className="w-6 h-6 text-white" />
              </FeatureIconWrapper>

              <div>
                <Paragraph className="text-xl font-semibold text-left mb-5 text-gray-900">
                  Address
                </Paragraph>
                <div className="text-base font-semibold text-[#B38217]">{address}</div>
              </div>
            </div>
            <div className="p-6 flex flex-col gap-16 bg-gray-50 rounded-2xl">
              <FeatureIconWrapper>
                <Phone className="w-6 h-6 text-white" />
              </FeatureIconWrapper>

              <div>
                <Paragraph className="text-xl font-semibold text-left mb-5 text-gray-900">
                  Contact
                </Paragraph>
                <Link
                  href={`tel:${phone}`}
                  className="text-base font-semibold text-[#B38217] mb-3 block"
                >
                  {phone}
                </Link>
                {website && websiteName && (
                  <Link
                    href={website}
                    className="text-base font-semibold text-[#B38217]"
                    target="_blank"
                  >
                    {websiteName}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
};
