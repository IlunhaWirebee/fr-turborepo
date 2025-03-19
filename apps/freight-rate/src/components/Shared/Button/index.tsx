import { cva, VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import { ButtonHTMLAttributes, forwardRef } from 'react';
import { Loading } from '../Icons';
import { cn } from '../../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-[8px] rounded-[8px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background hover:cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-gray-800 text-white hover:bg-gray-700 focus:ring-ring focus:ring-4 focus:bg-gray-600 disabled:bg-gray-300 shadow-sm',

        secondary:
          'bg-gray-50 hover:bg-gray-100 border border-gray-50 hover:border-gray-100 drop-shadow-[0_1px_2px_rgba(16, 24, 40,0.25)] shadow-sm',
        'secondary-gray':
          'bg-white hover:bg-gray-50 border border-gray-200 hover:border-gray-300 shadow-[0_1px_2px_rgba(16,24,40,0.05)] focus:ring-4 focus:ring-gray-100 text-gray-700 shadow-sm',
        'tertiary-gray':
          'bg-white hover:bg-gray-50 border border-gray-300 hover:border-gray-300 shadow-xs focus:ring-4 focus:ring-gray-100 text-gray-700',

        link: 'underline-offset-4 text-primary-700 hover:text-primary-800 focus:text-primary-700',
        'link-secondary': 'text-golden-700 hover:text-golden-800 focus:text-golden-700',
        'error-ghost': 'text-error-500 bg-transparent hover:text-error-600',
        'warning-ghost': 'text-gray-600 bg-transparent hover:text-gray-700',
        'blue-ghost': 'text-blue-light-500 bg-transparent hover:text-blue-light-600',
        ghost: 'hover:bg-gray-50 text-gray-700 data-[state=open]:bg-gray-50',
        outline: 'border border-gray-300 hover:bg-gray-100 hover:text-accent-foreground shadow-sm',
        tertiary:
          'bg-golden-500 text-white hover:bg-golden-700 focus:bg-golden-500 focus:ring-golden-200 focus:ring-4  disabled:bg-golden-200 shadow-sm',
        'tertiary-brown':
          'bg-golden-200 text-golden-700 hover:text-golden-800 focus:bg-golden-100 focus:ring-golden-200 focus:ring-4  disabled:bg-golden-25',
        'primary-indigo':
          'bg-indigo-500 text-white hover:bg-indigo-600 focus:bg-indigo-500 focus:ring-indigo-200 focus:ring-4  disabled:bg-indigo-100 shadow-sm',
        pagination:
          'px-2 py-2 bg-white rounded-lg shadow border border-gray-300 justify-center items-center gap-2 flex hover:bg-gray-50 transition-colors duration-200 focus:bg-transparent focus:ring-[#F2F4F7] focus:ring-4 disabled:opacity-40',
      },
      size: {
        icon: 'h-10 w-10 p-0',
        default: 'h-10 py-2.5 px-4',
        sm: 'h-9 px-3.5 py-2 rounded-md text-sm',
        md: 'py-3 px-5 text-base h-12 rounded-md h-12',
        lg: 'py-2.5 px-[18px] rounded-md h-[60px] text-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

interface ButtonLink {
  href?: string | Record<string, unknown>;
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants>,
    ButtonLink {
  isLoading?: boolean;
  target?: string;
  linkType?: string;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, href, variant, size, children, isLoading, target, linkType, ...props }, ref) => {
    return href && !props.disabled ? (
      <Link
        aria-disabled={props.disabled}
        className={cn(buttonVariants({ variant, size, className }))}
        href={href}
        target={target}
        type={linkType}
      >
        {children}
      </Link>
    ) : (
      <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
        {children}
        {isLoading && size !== 'icon' && <Loading className="animate-spin w-4 h-4" />}
      </button>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
