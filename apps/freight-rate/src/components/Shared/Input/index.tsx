import { useField } from 'formik';
import { forwardRef, HTMLInputTypeAttribute, InputHTMLAttributes, useState } from 'react';

import { AlertCircle, Eye } from '../Icons';
import { cn } from '@/lib/utils';
// import { CurrencyInput } from 'react-currency-mask';
import InputMask from 'react-input-mask';

import { X } from 'lucide-react';
import CurrencyInput from 'react-currency-input-field';
import { Label } from '../Label';
import { ChevronDown } from 'lucide-react';

interface Input {
  optional?: boolean;
  label?: string;
  labelClassName?: string;
  inputClassName?: Function | string;
  errorClassName?: string;
  errorIconClassName?: string;
  currencyMask?: boolean;
  inputMask?: string;
  helpText?: string;
  clearable?: boolean;
  clearIconClassName?: string;
  showPasswordEye?: boolean;
  onClear?: () => void;
  isLoading?: boolean;
  showArrowIcon?: boolean;
}

interface FormVariant {
  inline?: boolean;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, Input, FormVariant {}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      currencyMask,
      className,
      inputClassName,
      inline,
      label,
      labelClassName,
      errorClassName,
      errorIconClassName,
      name,
      helpText,
      type,
      clearable,
      onClear,
      showPasswordEye,
      clearIconClassName,
      isLoading,
      showArrowIcon,
      ...props
    },
    ref,
  ) => {
    const [fieldProps, { touched, error }, { setValue }] = useField(name ?? '');
    const [inputType, setInputType] = useState<HTMLInputTypeAttribute | undefined>(type);

    const handleClickShowPassword = () => {
      if (inputType === 'password') {
        setInputType('text');
      } else if (inputType === 'text') {
        setInputType('password');
      }
    };

    return (
      <div
        className={cn(
          'relative',
          inline ? 'grid grid-cols-4 items-center gap-4' : 'w-full mb-5',
          className,
        )}
      >
        {label ? (
          <Label
            htmlFor={name}
            className={cn(inline ? 'text-right' : 'mb-2 block', labelClassName)}
          >
            {label} {props.optional ? <span className="text-gray-400">(optional)</span> : null}
          </Label>
        ) : null}

        {currencyMask ? (
          <CurrencyInput
            placeholder={props.placeholder ?? '$0.00'}
            name={name}
            prefix="$"
            decimalSeparator="."
            groupSeparator=","
            value={fieldProps.value}
            decimalsLimit={2}
            decimalScale={2}
            onValueChange={(value) => {
              setValue(value);
            }}
            className={cn(
              'flex h-10 w-full rounded-[8px] border focus-visible:border-gray-500 bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground shadow-sm',
              'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring',
              touched && error ? 'border-input-error pr-8' : 'border-input',
              inputClassName,
              props.disabled
                ? 'cursor-not-allowed bg-gray-50 text-gray-500 pointer-events-none'
                : '',
            )}
            ref={ref}
          />
        ) : (
          <div className="relative">
            {' '}
            {props.inputMask ? (
              <InputMask mask={props.inputMask} {...fieldProps} disabled={props.disabled}>
                <input
                  {...fieldProps}
                  {...props}
                  type={inputType}
                  className={cn(
                    'flex h-10 w-full rounded-[8px] border focus-visible:border-gray-500 bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground shadow-sm',
                    'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring',
                    'disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500',
                    touched && error ? 'border-input-error' : 'border-input',
                    inputClassName,
                  )}
                  ref={ref}
                />
              </InputMask>
            ) : (
              <input
                {...fieldProps}
                {...props}
                type={inputType}
                className={cn(
                  'flex h-10 w-full rounded-[8px] border focus-visible:border-gray-500 bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground shadow-sm',
                  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring',
                  'disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500',
                  touched && error ? 'border-input-error pr-8' : 'border-input',
                  inputClassName,
                )}
                ref={ref}
              />
            )}
            {showPasswordEye ? (
              <div
                className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2"
                onClick={handleClickShowPassword}
              >
                <Eye className="w-4" />
              </div>
            ) : (
              ''
            )}
            {showArrowIcon && !fieldProps.value && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <ChevronDown className="w-4" />
              </div>
            )}
            {isLoading && (
              <div className="h-full rounded-[8px] absolute bottom-0 w-full bg-white overflow-hidden border-input z-10">
                <div className="bg-gray-200 absolute top-0 w-full animate-pulse h-full"></div>
              </div>
            )}
          </div>
        )}

        {clearable && fieldProps.value && (
          <button
            type="button"
            className={cn(
              'outline-none absolute right-3',
              !label ? 'top-3' : 'top-[30px]',
              clearIconClassName,
            )}
            onClick={(e) => {
              setValue('');
              onClear?.();
            }}
          >
            <X className="w-4 text-gray-800 pointer-events-none" />
          </button>
        )}

        {!(touched && error) && helpText && (
          <div className="mt-1 text-sm text-gray-600">{helpText}</div>
        )}

        {touched && error ? (
          <>
            {!showPasswordEye && !clearable ? (
              <AlertCircle
                className={cn(
                  'w-4 text-error-500 absolute right-3',
                  !label ? 'top-3' : 'top-[34px]',
                  errorIconClassName,
                )}
              />
            ) : (
              ''
            )}
            {/* whitespace-pre */}
            <div className={cn('mt-1 text-sm text-error-500 text-left', errorClassName)}>
              {error}
            </div>
          </>
        ) : null}
      </div>
    );
  },
);
Input.displayName = 'Input';

export { Input };
