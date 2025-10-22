import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const StatusVariant = cva(
  'px-2 py-0.5 rounded-2xl border text-xs inline-flex items-center whitespace-pre font-medium capitalize',
  {
    variants: {
      variant: {
        pending: 'border-freight-rate-primary-600 text-freight-rate-primary-700',
        active: 'border-success-500 text-success-700',
        error: 'border-error-500 text-error-700 bg-error-50',
      },
    },
    defaultVariants: {
      variant: 'active',
    },
  },
);

export const UserStatus = ({
  variant,
  children,
}: {
  variant: string;
  children: React.ReactNode;
}) => {
  return <StatusLabel variant={variant}>{children}</StatusLabel>;
};

export const StatusLabel = ({
  className,
  variant,
  children,
}: {
  className?: string;
  variant: string;
  children?: React.ReactNode;
}) => {
  return (
    <div className={cn(StatusVariant({ variant: variant as any }), className)}>{children}</div>
  );
};
