import { AlertCircle, XClose } from '@/components/Shared/Icons';
import { cn } from '@/lib/utils';
import { cva, VariantProps } from 'class-variance-authority';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { ReactNode } from 'react';

const alertVariants = cva('p-4 flex gap-3 border rounded-md items-start relative', {
  variants: {
    variant: {
      error: 'bg-error-50 text-error-700 border-error-300',
      warning: 'rounded-xl border border-warning-300 bg-warning-25 p-4',
      success: 'bg-success-25 text-success-700 border-success-300',
      blue: 'bg-blue-25 text-blue-700 border-blue-300',
    },
  },
  defaultVariants: {
    variant: 'error',
  },
});

interface Alert {
  title: string;
  text: string;
  className?: string;
  headingClassName?: string;
  iconClassName?: string;
  children?: ReactNode;
  onClose?: () => void;
  showCloseIcon?: boolean;
}

interface AlertProps extends Alert, VariantProps<typeof alertVariants> {}

export const Alert = ({
  title,
  text,
  className,
  variant,
  children,
  headingClassName,
  iconClassName,
  showCloseIcon = false,
  onClose,
}: AlertProps) => {
  return (
    <div className={cn(alertVariants({ variant }), className)}>
      {showCloseIcon && (
        <XClose
          className="w-5 h-5 text-error-500 absolute top-4 right-4 cursor-pointer stroke-[1px]"
          onClick={onClose}
        />
      )}

      {variant === 'error' && <AlertCircle className={cn('w-4 relative top-0.5', iconClassName)} />}
      {variant === 'warning' && (
        <AlertTriangle className={cn('w-5 relative top-0.5', iconClassName)} />
      )}
      {variant === 'success' ||
        (variant === 'blue' && (
          <CheckCircle className={cn('w-4 relative top-0.5', iconClassName)} />
        ))}

      <div>
        <div className={cn('text-sm font-semibold', headingClassName)}>{title}</div>
        {text && <div className="text-sm">{text}</div>}
        {children && children}
      </div>
    </div>
  );
};
