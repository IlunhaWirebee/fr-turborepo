import { Field, Form, Formik } from 'formik';
import { Fragment, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Check, Loading, PlusCircle, Search } from '@/components/Shared/Icons';
import { Input } from '@/components/Shared/Input';

function Root({
  children,
  placeholder,
  open,
  setOpen,
  onChange,
  onClear,
  onClick,
  label,
  name,
  searchValue,
  getInputEvent,
  hideSearchIcon,
  autoComplete,
  inputClassName,
  showInputArrowIcon,
  onInputFocus,
  ...props
}: {
  name?: string;
  label?: string;
  children: React.ReactNode;
  placeholder: string;
  open: boolean;
  getInputEvent?: (e: any) => void;
  searchValue?: string;
  hideSearchIcon?: boolean;
  autoComplete?: string;
  onClear?: () => void;
  onClick?: (e: any) => void;
  setOpen: (open: boolean) => void;
  onChange: (searchTerm: string) => void;
  inputClassName?: string;
  showInputArrowIcon?: boolean;
  onInputFocus?: (e: any) => void;
}) {
  return name ? (
    <Fragment>
      <SearchInput
        onClear={onClear}
        onChange={(e: any) => {
          onChange(e.target.value);
          getInputEvent?.(e);
        }}
        onClick={onClick}
        name={name}
        label={label}
        setOpen={setOpen}
        placeholder={placeholder}
        hideSearchIcon={hideSearchIcon}
        autoComplete={autoComplete}
        className={inputClassName}
        showArrowIcon={showInputArrowIcon}
        onFocus={onInputFocus}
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
            onClick={onClick}
            placeholder={placeholder}
            autoComplete={autoComplete}
            className={inputClassName}
            showArrowIcon={showInputArrowIcon}
            onFocus={onInputFocus}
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
  searchResultsClassName,
}: {
  name?: string;
  children: ReactNode;
  setOpen: (open: boolean) => void;
  isLoading: boolean;
  searchResultsClassName?: string;
}) => {
  return (
    <Field name={name ?? 'search'}>
      {() => (
        <div className="relative">
          <div onMouseDown={() => setOpen(false)} className="fixed inset-0 z-10"></div>

          <div
            className={cn(
              'absolute z-30 w-full bg-white rounded-[8px] shadow-lg max-h-[272px] overflow-scroll scrollbar-hide',
              searchResultsClassName,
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
      )}
    </Field>
  );
};

const ResultsHeader = ({ children }) => (
  <div className="text-sm text-gray-500 px-[14px] my-[10px]">{children}</div>
);

const ResultsFooter = ({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: (value?: string) => void;
}) => (
  <Field name="search">
    {({ field }) =>
      field.value ? (
        <div className="text-sm px-[6px] py-1 border-t first-of-type:border-none">
          <button
            type="button"
            onClick={() => onClick(field.value)}
            className="w-full flex h-[44px] items-center text-gray-400 gap-1 px-[10px] hover:bg-gray-50 rounded-[6px]"
          >
            <PlusCircle className="w-5 text-blue-light-500" />
            <div className="text-left truncate">
              add <span className="text-gray-900">{field.value}</span> {children}
            </div>
          </button>
        </div>
      ) : null
    }
  </Field>
);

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

      {props.checked ? <Check className="w-5 text-warning-500" /> : null}
    </button>
  </div>
);

const ResultItemTitle = ({
  children,
  checked,
}: {
  children: React.ReactNode;
  checked?: boolean;
}) => (
  <div
    className={cn('text-left font-medium w-full', checked ? 'text-warning-500' : 'text-gray-900')}
  >
    {children}
  </div>
);

const ResultItemText = ({ children }) => <div className="text-gray-400">{children}</div>;

const SearchInput = ({
  setOpen,
  onChange,
  onClear,
  onClick,
  placeholder,
  label,
  name,
  hideSearchIcon,
  autoComplete,
  className,
  showArrowIcon = true,
  onFocus,
}: {
  name: string;
  label?: string;
  placeholder: string;
  searchValue?: string;
  hideSearchIcon?: boolean;
  onClear?: () => void;
  onClick?: (e: any) => void;
  setOpen: (open: boolean) => void;
  onChange: (e: any) => void;
  autoComplete?: string;
  className?: string;
  showArrowIcon: boolean;
  onFocus?: (e: any) => void;
}) => {
  return (
    <div
      onMouseDown={(e) => {
        const target = e.target as HTMLElement;

        if (target.classList.contains('clear-icon')) {
          return;
        }
        setOpen(true);
      }}
      className="relative z-20"
    >
      {!hideSearchIcon && <Search className="w-5 absolute top-[31px] left-2 text-gray-500" />}
      <Input
        onKeyUp={(e) => {
          onChange?.(e);
        }}
        onClick={onClick}
        onClear={onClear}
        clearable={true}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onFocus={onFocus}
        inputClassName={!hideSearchIcon ? 'pl-8' : ''}
        clearIconClassName="clear-icon"
        label={label ?? 'Search'}
        name={name}
        className={cn('mb-2', className)}
        showArrowIcon={showArrowIcon}
      />
    </div>
  );
};

const NoResults = ({ searchTerm, isLoading }: { searchTerm?: string; isLoading: boolean }) => (
  <Field name="search">
    {({ field }) =>
      !isLoading && (!searchTerm || field.value === searchTerm) ? (
        <div className="text-sm text-gray-400 py-2.5 px-3.5">
          The search of <span className="text-gray-900">{field.value}</span> is not given any
          result...
        </div>
      ) : null
    }
  </Field>
);

const ResultsList = ({ children }) => (
  <div className="max-h-[400px] overflow-auto scrollbar-hide">{children}</div>
);

export const SearchBox = Object.assign(Root, {
  Input: SearchInput,
  Results,
  ResultsHeader,
  ResultsFooter,
  ResultItem,
  ResultItemTitle,
  ResultItemText,
  NoResults,
  ResultsList,
});
