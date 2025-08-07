import { HeadingProps } from '@/@types/main';
import { cn } from '@/lib/utils';

export const HeadingH4 = ({ children, className, itemProp }: HeadingProps) => {
  return (
    <h4 className={cn('text-gray-900 text-lg font-semibold', className)} itemProp={itemProp}>
      {children}
    </h4>
  );
};
