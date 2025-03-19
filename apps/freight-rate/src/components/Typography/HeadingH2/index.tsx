import { HeadingProps } from '@/@types/main';
import { cn } from '@/lib/utils';

export const HeadingH2 = ({ children, className, id }: HeadingProps) => {
  return (
    <h2
      id={id}
      className={cn(
        'text-gray-900 sm:text-4xl text-2xl leading-9 font-semibold sm:leading-[44px]',
        className,
      )}
    >
      {children}
    </h2>
  );
};
