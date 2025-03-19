'use client';

import { Label } from '@/components/Shared/Label';
import { Calendar, CalendarProps } from './Calendar';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Field } from 'formik';
import { useState } from 'react';
import { Button } from '@/components/Shared/Button';
import { CalendarNoDate } from '@/components/Shared/Icons';

type CalendarDatePickerProps = {
  name: string;
  className?: string;
  placeholder?: string;
  label?: string;
  children?: React.ReactNode;
  buttonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  onSelect?: (date: Date) => void;
  withApplyButton?: boolean;
  wrapperClassName?: string;
  errorClassName?: string;
};

export function CalendarDatePicker({
  name,
  className,
  placeholder,
  label,
  children,
  buttonProps,
  onSelect,
  withApplyButton,
  wrapperClassName,
  errorClassName,
  ...rest
}: CalendarDatePickerProps & CalendarProps) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>();

  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue }, meta }) => (
        <div className={cn('flex flex-col gap-2', wrapperClassName)}>
          {label && <Label htmlFor={name}>{label}</Label>}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <div className="relative w-full">
                <Button
                  {...buttonProps}
                  variant={'outline'}
                  className={cn(
                    'justify-between text-left font-normal whitespace-pre relative text-base',
                    !field.value && 'text-gray-500',
                    meta.touched && meta.error && 'border-input-error error',
                    className,
                  )}
                >
                  {field.value ? (
                    <div className="contents">
                      <div className="truncate">{format(new Date(field.value), 'PP')}</div>
                      {children}
                    </div>
                  ) : (
                    <span>{placeholder ?? 'Pick a date'}</span>
                  )}

                  <CalendarNoDate className="w-4 text-gray-700" />
                </Button>

                {meta.touched && meta.error ? (
                  <div
                    className={cn(
                      'mt-1 text-sm text-error-500 text-left font-normal -bottom-6 left-0 absolute',
                      errorClassName,
                    )}
                  >
                    {meta.error}
                  </div>
                ) : null}
              </div>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0">
              <Calendar
                {...rest}
                mode="single"
                selected={new Date(field.value)}
                onSelect={(value: Date | undefined) => {
                  if (!value) {
                    setOpen(false);
                    return;
                  }
                  if (withApplyButton) {
                    setDate(value);
                    return;
                  }

                  setFieldValue(name, `${format(value as Date, 'yyyy-LL-dd')}T00:00:00`);
                  setOpen(false);
                  onSelect?.(value as Date);
                }}
                initialFocus
              />
              {withApplyButton && (
                <div className="flex gap-3 w-full p-4 border-t">
                  <Button
                    className="w-full"
                    onClick={() => {
                      setDate(field.value);
                      setOpen(false);
                    }}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setFieldValue(name, `${format(date as Date, 'yyyy-LL-dd')}T00:00:00.000Z`);
                      setOpen(false);
                      onSelect?.(date as Date);
                    }}
                  >
                    Apply
                  </Button>
                </div>
              )}
            </PopoverContent>
          </Popover>
        </div>
      )}
    </Field>
  );
}
