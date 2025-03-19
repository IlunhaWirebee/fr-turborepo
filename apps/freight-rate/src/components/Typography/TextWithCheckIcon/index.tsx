import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Paragraph } from '@/components/Typography/Paragraph';
import { CheckIcon } from '@/components/Shared/Icons';

interface TextWithCheckIconProps {
  children: ReactNode;
  className?: string;
  iconClassName?: string;
}
export const TextWithCheckIcon = ({
  children,
  className,
  iconClassName,
}: TextWithCheckIconProps) => {
  return (
    <div className={cn('justify-start items-center gap-3 flex', className)}>
      <CheckIcon className={cn('min-w-[28px] w-7 h-7', iconClassName)} />
      <Paragraph>{children}</Paragraph>
    </div>
  );
};
