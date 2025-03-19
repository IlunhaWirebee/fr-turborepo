import { IconWithNameAndTextInfoProps } from '@/@types/Contact';
import { FeatureIconWrapper } from '@/components/Shared/FeatureIconWrapper';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';

export const ServicesBenefitItem = ({
  icon: Icon,
  name,
  description,
}: IconWithNameAndTextInfoProps) => {
  return (
    <div className="py-8 px-6 flex flex-col justify-start items-center gap-4 bg-gray-50 rounded-2xl">
      <FeatureIconWrapper>
        <Icon className="w-6 h-6 text-white" />
      </FeatureIconWrapper>
      <div className="text-center">
        <HeadingH3 className="mb-2 leading-[30px]">{name}</HeadingH3>
        <Paragraph>{description}</Paragraph>
      </div>
    </div>
  );
};
