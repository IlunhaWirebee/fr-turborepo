import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { VariantProps, cva } from 'class-variance-authority';
import { Field, useFormikContext } from 'formik';
import { Check } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

const checkboxVariants = cva(
  'peer h-4 w-4 shrink-0 rounded-sm border border-input ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ',
  {
    variants: {
      variant: {
        default: 'data-[state=checked]:border-primary data-[state=checked]:bg-gray-50',
        secondary:
          'data-[state=checked]:border-freight-rate-primary-600 data-[state=checked]:bg-freight-rate-primary-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);
type CheckboxProps = React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
  label?: string | React.ReactNode;
  onChange?: (state: boolean) => void;
  error?: string;
  labelClassName?: string;
  checkedIconClass?: string;
  isLoading?: boolean;
  parentClassName?: string;
} & VariantProps<typeof checkboxVariants>;

export const FormCheckbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ name, className, ...props }, ref) => {
  const form = useFormikContext();

  return (
    <Field name={name}>
      {({ field, form: { setFieldValue }, meta: { error } }) => (
        <Checkbox
          value={field.value}
          onChange={(checked) => {
            setFieldValue(name, checked);
          }}
          error={form.submitCount > 0 ? error : undefined}
          ref={ref}
          {...props}
          className={className}
        />
      )}
    </Field>
  );
});

const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(
  (
    {
      name,
      className,
      variant,
      labelClassName,
      checkedIconClass,
      isLoading,
      error,
      label,
      id,
      parentClassName,
      onChange,
      ...props
    },
    ref,
  ) => (
    <div>
      <div className={cn('flex items-center gap-3 relative', parentClassName)}>
        <CheckboxPrimitive.Root
          onCheckedChange={onChange}
          ref={ref}
          id={id}
          className={cn(
            checkboxVariants({ variant }),
            className,
            error !== undefined && 'border-red-500',
          )}
          {...props}
        >
          {isLoading && (
            <div className="absolute top-0.5 left-0 border border-1 rounded-sm  border-gray-200 animate-pulse h-4 w-4 bg-gray-200 z-10"></div>
          )}
          <CheckboxPrimitive.Indicator
            className={cn('flex items-center justify-center text-primary')}
          >
            <Check className={cn('w-4 h-4', checkedIconClass)} />
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
        {label && (
          <label className={cn('text-gray-500 text-xs font-medium', labelClassName)} htmlFor={id}>
            {label}
          </label>
        )}
      </div>
      {error && typeof error === 'string' && (
        <div className="mt-1 text-sm text-error-500 text-left">{error}</div>
      )}
    </div>
  ),
);
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
