import { HeadingProps } from '@/@types/main';
import { cn } from '@/lib/utils';

export const HeadingH1 = ({ children, className }: HeadingProps) => {
  return (
    <h1
      className={cn(
        'text-center text-gray-900 sm:text-5xl text-3xl font-semibold sm:leading-[60px]',
        className,
      )}
    >
      {children}
    </h1>
  );
};
