import { ParagraphProps } from '@/@types/main';
import { cn } from '@/lib/utils';

export const Paragraph = ({ children, className }: ParagraphProps) => {
  return (
    <p className={cn('text-gray-600 text-base font-normal leading-normal', className)}>
      {children}
    </p>
  );
};
