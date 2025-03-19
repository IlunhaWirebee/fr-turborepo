import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Field, useFormikContext } from 'formik';
import { Check } from 'lucide-react';
import * as React from 'react';

import { VariantProps, cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Lightning } from '@/components/Shared/Icons';

const checkboxVariants = cva(
  'peer h-4 w-4 shrink-0 rounded-sm border border-input ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ',
  {
    variants: {
      variant: {
        default: 'data-[state=checked]:border-primary data-[state=checked]:bg-gray-50',
        secondary:
          'bg-white data-[state=checked]:border-freight-rate-primary-600 data-[state=checked]:bg-freight-rate-primary-200',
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
} & VariantProps<typeof checkboxVariants>;

export const FormCheckboxSecondary = React.forwardRef<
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
      error,
      label,
      id,
      onChange,
      ...props
    },
    ref,
  ) => (
    <>
      <div className="flex items-center gap-3 px-4 py-2.5 border border-gray-300 rounded-lg relative">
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
          <CheckboxPrimitive.Indicator
            className={cn('flex items-center justify-center text-primary')}
          >
            <Check className={cn('w-4 h-4', checkedIconClass)} />
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
        {label && (
          <div className="flex items-center gap-1">
            <label
              className="absolute top-0 right-0 bottom-0 left-0 cursor-pointer"
              htmlFor={id}
            ></label>
            <Lightning className="text-freight-rate-primary-600 w-[18px] h-[18px]" />
            <span className={cn('text-gray-900 text-xs font-medium', labelClassName)}>{label}</span>
          </div>
        )}
      </div>
      {error && <div className="mt-1 text-sm text-error-500 text-left">{error}</div>}
    </>
  ),
);
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
