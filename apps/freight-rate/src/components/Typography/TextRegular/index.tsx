import { VariantProps, cva } from 'class-variance-authority';
import { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

const textRegularVariants = cva('font-normal', {
  variants: {
    variant: {
      default: 'text-gray-900',
      gray: 'text-gray-500',
      white: 'text-white',
    },
    size: {
      default: 'text-base',
      small: 'text-sm leading-5',
      xsmall: 'text-xs leading-3',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

interface TextRegularProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof textRegularVariants> {
  textContent: string | ReactNode;
  className?: string;
}
export const TextRegular = ({ textContent, className, variant, size }: TextRegularProps) => {
  return <div className={cn(textRegularVariants({ variant, size, className }))}>{textContent}</div>;
};
