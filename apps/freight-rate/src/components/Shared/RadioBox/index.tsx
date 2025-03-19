import { Check } from '@/components/Shared/Icons';
import { IconWrapper } from '@/components/Shared/IconWrapper';
import { cn } from '@/lib/utils';
import { Field } from 'formik';
import React, { ReactNode } from 'react';

export const RadioBox = ({
  name,
  value,
  title,
  text,
  textClassName,
  icon,
  children,
  disabled,
}: {
  value: string | number | boolean;
  name: string;
  title: ReactNode;
  text?: string;
  textClassName?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  disabled?: boolean;
}) => {
  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue }, meta }) => (
        <div
          onClick={() => setFieldValue(name, value)}
          role="radio"
          className={cn(
            'p-4 border border-gray-200 rounded-lg cursor-pointer mb-2 border-collapse flex flex-col gap-4',
            field.value === value
              ? 'border-freight-rate-primary-600 ring-1 ring-freight-rate-primary-600'
              : 'border-yellow-300',
            disabled ? 'opacity-70 pointer-events-none' : '',
          )}
        >
          <div className="flex justify-between">
            <div className="flex gap-4">
              {icon && <IconWrapper>{icon}</IconWrapper>}

              <div className="flex flex-col justify-center">
                <div
                  className={cn(
                    field.value === value ? 'text-freight-rate-primary-700' : 'text-gray-700',
                    'font-medium',
                  )}
                >
                  {title}
                </div>
                {text ? (
                  <div
                    className={cn(
                      field.value === value ? 'text-freight-rate-primary-600' : 'text-gray-600 ',
                      textClassName,
                      'text-sm',
                    )}
                  >
                    {text}
                  </div>
                ) : null}
              </div>
            </div>

            <div>
              {field.value === value ? (
                <div className="w-4 h-4 rounded-full bg-freight-rate-primary-600 text-white flex items-center justify-center">
                  <Check className="w-3" />
                </div>
              ) : (
                <div className="w-4 h-4 rounded-full border border-gray-300"></div>
              )}
            </div>
          </div>
          {children}
        </div>
      )}
    </Field>
  );
};

export const RadioBoxSecondary = ({
  name,
  value,
  children,
  disabled,
}: {
  value: string | number | boolean;
  name: string;
  children?: React.ReactNode;
  disabled?: boolean;
}) => {
  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue }, meta }) => (
        <div
          onClick={() => setFieldValue(name, value)}
          role="radio"
          className={cn(
            'p-4 border border-gray-200 rounded-lg cursor-pointer border-collapse flex flex-col gap-4',
            field.value === value
              ? 'border-freight-rate-primary-600 ring-3 ring-freight-rate-primary-600 border-[2px] p-[15px]'
              : 'border-gray-200',
            disabled ? 'opacity-70 pointer-events-none' : '',
          )}
        >
          <div className="flex justify-between">
            {children}
            <div>
              {field.value === value ? (
                <div className="w-4 h-4 rounded-full bg-freight-rate-primary-600 text-white flex items-center justify-center">
                  <Check className="w-2.5" />
                </div>
              ) : (
                <div className="w-4 h-4 rounded-full border border-gray-300"></div>
              )}
            </div>
          </div>
        </div>
      )}
    </Field>
  );
};
export const RadioBoxTertiary = ({
  name,
  value,
  title,
  children,
  disabled,
}: {
  value: string | number | boolean;
  name: string;
  title: string;
  children?: React.ReactNode;
  disabled?: boolean;
}) => {
  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue }, meta }) => (
        <div
          onClick={() => setFieldValue(name, value)}
          role="radio"
          className={cn(
            'p-2 0 rounded-md cursor-pointer border-collapse flex flex-col gap-4 ',
            field.value === value ? 'bg-freight-rate-primary-600' : 'bg-transparent',
            disabled ? 'pointer-events-none' : '',
          )}
        >
          <div className="flex justify-center ">
            <div className="flex gap-4">
              <div className="flex flex-col justify-center ">
                <div
                  className={cn(
                    'text-gray-700 font-medium text-sm',
                    disabled ? 'text-gray-300' : '',
                    field.value === value && 'text-white',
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
