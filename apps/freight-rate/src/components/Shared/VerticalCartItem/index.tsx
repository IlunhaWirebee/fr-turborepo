import { IconWithNameAndTextInfoProps } from '@/@types/Contact';
import { FeatureIconWrapper } from '../FeatureIconWrapper';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';

export const VerticalCartItem = ({
  icon: Icon,
  name,
  description,
}: IconWithNameAndTextInfoProps) => {
  return (
    <div className="p-6 flex gap-6 bg-gray-50 rounded-2xl ">
      <FeatureIconWrapper>
        <Icon className="w-6 h-6 text-white" />
      </FeatureIconWrapper>

      <div>
        <HeadingH3 className="text-lg font-medium text-left mb-2">{name}</HeadingH3>
        <Paragraph>{description}</Paragraph>
      </div>
    </div>
  );
};
