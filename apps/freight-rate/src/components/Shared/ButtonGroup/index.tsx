import { SelectItem } from '@/@types/QuoteForm';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export const ButtonGroup = ({
  options,
  onChange,
  className,
  defaultValue,
  // name of the query parameter
  withQuery = '',
}: {
  options: SelectItem[];
  onChange: (value) => void;
  className?: string;
  defaultValue?: string;
  withQuery?: string;
}) => {
  const router = useRouter();
  const [activeButton, setActiveButton] = useState(defaultValue || options[0].value);

  useEffect(() => {
    if (!withQuery) {
      return;
    }

    if (router.query[withQuery]) {
      setActiveButton(router.query[withQuery] as string);
    }
  }, [router.query]);

  const onButtonClicked = (value: string) => {
    onChange(value);
    setActiveButton(value);
  };
  return (
    <div className="w-full">
      <div
        className={cn(
          'w-full flex rounded-lg border border-gray-300 overflow-hidden max-w-[243px]',
          className,
        )}
      >
        {options.map((option, index) => {
          return (
            <button
              type="button"
              className={cn(
                'grow py-2.5 px-4 outline-none cursor-pointer border-collapse flex flex-col border-r border-gray-300 last:border-none bg-white text-gray-700',
                activeButton === option.value && 'bg-gray-50 text-gray-800',
              )}
              key={index}
              onClick={() => onButtonClicked(option.value)}
            >
              <div className="flex justify-center items-center">
                <div className="font-semibold text-sm ">{option.label}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
