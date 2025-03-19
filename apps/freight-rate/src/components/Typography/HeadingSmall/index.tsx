import { VariantProps, cva } from 'class-variance-authority';
import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const headingSmallVariants = cva('font-semibold text-gray-900', {
  variants: {
    variant: {
      default: 'text-gray-900',
    },
    size: {
      default: 'text-sm leading-5',
      xs: 'text-xs leading-[18px]',
      lg: 'text-lg font-semibold',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});
interface HeadingSmallProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof headingSmallVariants> {
  textContent: string;
  className?: string;
}
export const HeadingSmall = ({ textContent, className, variant, size }: HeadingSmallProps) => {
  return <h4 className={cn(headingSmallVariants({ variant, size, className }))}>{textContent}</h4>;
};
