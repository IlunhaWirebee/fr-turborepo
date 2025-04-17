import { SearchForm } from '@/components/SearchForm';
import { parseQueryParams } from '@/lib/utils';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export const SearchWithQuery = ({
  search,
  searchParams,
  pathname,
  placeholder,
}: {
  search: string;
  searchParams: any;
  pathname: string;
  placeholder?: string;
}) => {
  const router = useRouter();
  const [input, setInput] = useState<string>();

  useEffect(() => {
    if (typeof input === 'undefined') {
      return;
    }

    if (!input.length) {
      router.push(
        `${pathname}?${parseQueryParams({
          searchParams,
          filter: ['search', 'page'],
        })}`,
      );
      return;
    }

    const timeout = setTimeout(() => {
      router.push(
        `${pathname}?${parseQueryParams({
          searchParams,
          filter: ['search', 'page'],
          add: [{ key: 'search', value: input }],
        })}`,
      );
    }, 300);

    return () => {
      clearTimeout(timeout);
    };
  }, [input]);

  return (
    <SearchForm value={search} search={(value) => setInput(value)} placeholder={placeholder} />
  );
};
