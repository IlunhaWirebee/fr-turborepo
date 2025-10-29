import { cn } from '@/lib/utils';
import { useField } from 'formik';
import {
  usePhoneInput,
  defaultCountries,
  parseCountry,
  FlagImage,
} from 'react-international-phone';
import 'react-international-phone/style.css';
import { Label } from '../Label';
import { InputHTMLAttributes } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/Shared/DropdownMenu';
import { ChevronDown } from 'lucide-react';
interface Input extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  name: string;
  isLoading?: boolean;
  isLargeInput?: boolean;
  inputClassName?: string;
  className?: string;
}
export const InputPhone = ({
  name,
  label,
  isLargeInput,
  isLoading,
  inputClassName,
  className,
  children,
  ...props
}: Input) => {
  const [fieldProps, { touched, error }, { setValue, setTouched }] = useField(name ?? '');

  const countries2 = defaultCountries.filter((country) => {
    const { iso2 } = parseCountry(country);
    return ['us', 'ca', 'ua', 'cz'].includes(iso2);
  });

  const { inputValue, phone, country, setCountry, handlePhoneValueChange, inputRef } =
    usePhoneInput({
      value: fieldProps.value,
      countries: countries2,
      onChange: ({ phone, inputValue, country }) => {
        setValue(phone);
      },
    });
  return (
    <div className={cn('mb-5', className)}>
      {label ? (
        <Label htmlFor={name} className={'text-left mb-2 block'}>
          {label}
        </Label>
      ) : null}
      <div className="relative w-full">
        <input
          {...props}
          onBlur={(e) => {
            fieldProps.onBlur(e);
            setTouched(true);
          }}
          value={inputValue}
          onChange={handlePhoneValueChange}
          ref={inputRef}
          className={cn(
            'flex h-10 w-full rounded-[8px] border focus-visible:border-gray-500 bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground shadow-sm',
            'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring',
            'disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 pl-16 bg-white',
            touched && error ? 'border-input-error pr-8' : 'border-input',
            isLargeInput ? 'h-11 py-2.5 pr-3.5 text-base placeholder:text-base' : '',
            inputClassName,
          )}
        />
        {children}
        {isLoading && (
          <div className="h-full rounded-[8px] absolute bottom-0 w-full bg-white overflow-hidden border-input z-10">
            <div className="bg-gray-200 absolute top-0 w-full animate-pulse h-full"></div>
          </div>
        )}
        <div className="absolute top-1/2 left-3 transform -translate-y-1/2 w-12">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex gap-1 items-center outline-none">
                <FlagImage iso2={country.iso2} style={{ display: 'flex' }} />
                <ChevronDown className="w-3 h-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="z-[999]">
              <div>
                {countries2.map((country) => {
                  const { name, iso2 } = parseCountry(country);
                  return (
                    <DropdownMenuItem
                      key={iso2}
                      onClick={() => {
                        setCountry(iso2);
                      }}
                    >
                      <div className="flex gap-2 items-center">
                        <FlagImage iso2={iso2} style={{ display: 'flex' }} />
                        <span>{name}</span>
                      </div>
                    </DropdownMenuItem>
                  );
                })}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="w-px h-full bg-gray-200 absolute left-14 top-0"></div>
      </div>

      {touched && error ? (
        <>
          <div className={cn('mt-1 text-sm text-error-500 text-left')}>{error}</div>
        </>
      ) : null}
    </div>
  );
};
