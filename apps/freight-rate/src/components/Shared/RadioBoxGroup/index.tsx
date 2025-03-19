import { SelectItem } from '@/@types/QuoteForm';
import { FormGroup } from '@/components/Shared/FormGroup';
import { cn } from '@/lib/utils';
import { Field } from 'formik';
import React from 'react';
export const RadioBoxGroup = ({
  radioValues,
  name,
  className,
  showGreenIcon,
}: {
  radioValues: SelectItem[];
  name: string;
  className?: string;
  showGreenIcon?: boolean;
}) => {
  return (
    <FormGroup
      className={cn('w-full flex rounded-lg border border-gray-300 overflow-hidden', className)}
    >
      {radioValues.map((radioValue, index) => {
        return (
          <RadioBox
            name={name}
            value={radioValue.value}
            title={radioValue.label}
            key={index}
            showGreenIcon={showGreenIcon}
          ></RadioBox>
        );
      })}
    </FormGroup>
  );
};

export const RadioBox = ({
  name,
  value,
  title,
  children,
  disabled,
  showGreenIcon = true,
}: {
  value: string | number | boolean;
  name: string;
  title: string;
  children?: React.ReactNode;
  disabled?: boolean;
  showGreenIcon?: boolean;
}) => {
  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue }, meta }) => (
        <div
          onClick={() => setFieldValue(name, value)}
          role="radio"
          className={cn(
            'grow py-2.5 px-3 cursor-pointer border-collapse flex flex-col border-r border-gray-300 last:border-none',
            field.value === value ? 'bg-gray-50' : 'bg-white',
            disabled ? 'pointer-events-none' : '',
          )}
        >
          <div className="flex justify-center ">
            <div className="flex gap-4">
              <div className="flex justify-center items-center">
                {field.value === value && showGreenIcon ? (
                  <div className="w-2.5 h-2.5 flex items-center justify-center mr-2">
                    <div className="w-2 h-2 rounded-full bg-success-500"></div>
                  </div>
                ) : (
                  ''
                )}
                <div
                  className={cn(
                    'font-medium text-sm',
                    disabled ? 'text-gray-300' : '',
                    field.value === value ? 'text-gray-800' : 'text-gray-700',
                  )}
                >
                  {title}
                </div>
              </div>
            </div>
          </div>
          {children}
        </div>
      )}
    </Field>
  );
};
export const RadioBoxClassic = ({
  name,
  value,
  title,
  children,
  disabled,
  showGreenIcon = true,
  className,
  onChange,
}: {
  value: string | number | boolean;
  name: string;
  title: string;
  children?: React.ReactNode;
  disabled?: boolean;
  showGreenIcon?: boolean;
  className?: string;
  onChange?: (name: string, value: string | number | boolean) => void;
}) => {
  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue }, meta }) => (
        <div
          onClick={() => {
            setFieldValue(name, value);
            onChange && onChange(name, value);
          }}
          role="radio"
          className={cn('flex gap-2 cursor-pointer', disabled ? 'pointer-events-none' : '')}
        >
          <div className="flex">
            <div className="flex gap-2 items-center">
              <div
                className={cn(
                  'w-4 h-4 rounded-full border border-gray-300 grid place-items-center',
                  field.value === value
                    ? 'border-freight-rate-primary-600 bg-freight-rate-primary-200'
                    : '',
                  className,
                )}
              >
                {field.value === value ? (
                  <div className="w-1.5 h-1.5 rounded-full bg-freight-rate-primary-600"></div>
                ) : (
                  ''
                )}
              </div>

              <div
                className={cn(
                  'font-medium text-sm',
                  disabled ? 'text-gray-300' : '',
                  field.value === value ? 'text-gray-800' : 'text-gray-700',
                )}
              >
                {title}
              </div>
            </div>
          </div>

          {children}
        </div>
      )}
    </Field>
  );
};
