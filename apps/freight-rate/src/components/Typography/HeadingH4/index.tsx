import { HeadingProps } from '@/@types/main';
import { cn } from '@/lib/utils';

export const HeadingH4 = ({ children, className }: HeadingProps) => {
  return <h4 className={cn('text-gray-900 text-lg font-semibold', className)}>{children}</h4>;
};
