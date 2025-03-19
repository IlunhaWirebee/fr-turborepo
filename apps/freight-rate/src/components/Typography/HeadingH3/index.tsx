import { HeadingProps } from '@/@types/main';
import { cn } from '@/lib/utils';

export const HeadingH3 = ({ children, className }: HeadingProps) => {
  return (
    <h3 className={cn('text-center text-gray-900 text-xl font-semibold', className)}>{children}</h3>
  );
};
