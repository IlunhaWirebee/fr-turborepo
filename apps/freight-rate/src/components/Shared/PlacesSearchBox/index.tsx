import { cn } from '@/lib/utils';
import { Field, Form, Formik, useField } from 'formik';
import React, { Fragment } from 'react';
import { Loading } from '../Icons';
import { Input } from '../Input';

function Root({
  children,
  placeholder,
  open,
  setOpen,
  onChange,
  onClear,
  label,
  name,
  searchValue,
  getInputEvent,
  onBlur,
  onMouseDown,
  className,
  inputErrorClassName,
  labelClassName,
  inputClassName,
  clearIconClassName,
  disabled,
  isInputValueLoading,
  isSearchResultsLoading,
  ...props
}: {
  name?: string;
  label?: string;
  children: React.ReactNode;
  placeholder: string;
  open: boolean;
  className?: string;
  inputErrorClassName?: string;
  labelClassName?: string;
  inputClassName?: string;
  clearIconClassName?: string;
  disabled?: boolean;
  isInputValueLoading?: boolean;
  isSearchResultsLoading?: boolean;
  getInputEvent?: (e: any) => void;
  searchValue?: string;
  onClear?: () => void;
  setOpen: (open: boolean) => void;
  onBlur?: (e: any) => void;
  onMouseDown?: (e: any) => void;
  onChange: (searchTerm: string) => void;
}) {
  return name ? (
    <Fragment>
      <SearchInput
        onClear={() => {
          onClear && onClear();
        }}
        onChange={(e: any) => {
          onChange(e.target.value);
          getInputEvent?.(e);
        }}
        onBlur={onBlur}
        onMouseDown={onMouseDown}
        name={name}
        label={label}
        setOpen={setOpen}
        className={className}
        placeholder={placeholder}
        inputErrorClassName={inputErrorClassName}
        labelClassName={labelClassName}
        inputClassName={inputClassName}
        clearIconClassName={clearIconClassName}
        isLoading={isInputValueLoading}
        disabled={disabled}
        {...props}
      />
      {open ? children : null}
    </Fragment>
  ) : (
    <Formik onSubmit={() => {}} initialValues={{ search: '' }}>
      <Form {...props}>
        <Fragment>
          <SearchInput
            onClear={onClear}
            onChange={(e: any) => {
              onChange(e.target.value);
            }}
            name={name ?? 'search'}
            label={label}
            setOpen={setOpen}
            placeholder={placeholder}
            inputErrorClassName={inputErrorClassName}
            labelClassName={labelClassName}
            inputClassName={inputClassName}
            clearIconClassName={clearIconClassName}
          />
          {open ? children : null}
        </Fragment>
      </Form>
    </Formik>
  );
}

const Results = ({
  children,
  setOpen,
  isLoading,
  name,
}: {
  name?: string;
  children: React.ReactNode;
  setOpen: (open: boolean) => void;
  isLoading: boolean;
}) => {
  const { props } = children as React.ReactElement;
  return (
    <Field name={name ?? 'search'}>
      {({ field }) =>
        field.value ? (
          <div className="relative">
            <div onMouseDown={() => setOpen(false)} className="fixed inset-0 z-10"></div>

            <div
              className={cn(
                !!props.children ? 'border ' : '',
                'absolute z-30 w-full bg-white rounded-[8px] shadow-lg',
              )}
            >
              {isLoading ? (
                <div className="p-3 flex justify-center items-center">
                  <Loading className="animate-spin w-4 h-4" />
                </div>
              ) : (
                children
              )}
            </div>
          </div>
        ) : null
      }
    </Field>
  );
};

const ResultItem = (
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & { checked?: boolean; className?: string },
) => (
  <div className="mx-1.5">
    <button
      {...props}
      type="button"
      className={cn(
        'px-2 py-2.5 hover:bg-gray-50 rounded-md my-2 cursor-pointer flex justify-between w-full items-center',
        props?.className,
      )}
    >
      <div className="flex flex-col items-start w-full">{props.children}</div>
    </button>
  </div>
);

const ResultItemText = ({ children }) => <div className="text-gray-400">{children}</div>;

const SearchInput = ({
  setOpen,
  onChange,
  onClear,
  placeholder,
  label,
  name,
  onBlur,
  onMouseDown,
  className,
  inputErrorClassName,
  labelClassName,
  inputClassName,
  clearIconClassName,
  disabled,
  isLoading,
}: {
  name: string;
  label?: string;
  placeholder: string;
  searchValue?: string;
  className?: string;
  inputErrorClassName?: string;
  labelClassName?: string;
  inputClassName?: string;
  clearIconClassName?: string;
  onClear?: () => void;
  setOpen: (open: boolean) => void;
  onChange: (e: any) => void;
  onBlur?: (e: any) => void;
  onMouseDown?: (e: any) => void;
  disabled?: boolean;
  isLoading?: boolean;
}) => {
  const [field] = useField(name || '');

  return (
    <div className="relative z-20">
      <Input
        onKeyUp={(e) => {
          onChange?.(e);
        }}
        onClear={onClear}
        clearable={true}
        autoComplete="off"
        errorClassName={inputErrorClassName}
        labelClassName={labelClassName}
        placeholder={placeholder}
        clearIconClassName={clearIconClassName}
        inputClassName={cn('pr-7', inputClassName)}
        label={label ?? 'Search'}
        name={name}
        type="text"
        data-1p-ignore
        disabled={disabled}
        className={cn('mb-2', className)}
        isLoading={isLoading}
        onBlur={(e) => {
          field.onBlur(e);
          onBlur?.(e);
        }}
        onMouseDown={onMouseDown}
      />
    </div>
  );
};

export const PlacesSearchBox = Object.assign(Root, {
  Input: SearchInput,
  Results,
  ResultItem,
  ResultItemText,
});
