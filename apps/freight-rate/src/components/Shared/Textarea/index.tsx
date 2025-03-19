import { Field } from 'formik';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { Label } from '../Label';

interface FormVariant {
  inline?: boolean;
}

interface TextareaLabel {
  label?: string;
  labelClassName?: string;
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    FormVariant,
    TextareaLabel {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, inline, labelClassName, name, maxLength, ...props }, ref) => {
    return (
      <Field name={name}>
        {({ field, meta }) => (
          <>
            <div className={cn(inline ? 'grid grid-cols-4 items-center gap-4' : '')}>
              {label ? (
                <Label
                  htmlFor={name}
                  className={cn(inline ? 'text-right' : 'mb-2 block', labelClassName)}
                >
                  {label}
                </Label>
              ) : null}
              <textarea
                className={cn(
                  'flex h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                  meta.touched && meta.error ? 'border-input-error' : 'border-input',
                  className,
                )}
                ref={ref}
                {...props}
                {...field}
              />
            </div>
            <div className="flex items-center">
              {meta?.error && <p className="text-error-500 text-sm">{meta.error}</p>}
              {Boolean(maxLength) && (
                <div className="text-right text-sm text-gray-600 mt-1.5 ml-auto">
                  {field?.value?.length ?? 0}/{maxLength}
                </div>
              )}
            </div>
          </>
        )}
      </Field>
    );
  },
);

Textarea.displayName = 'Textarea';

export { Textarea };
