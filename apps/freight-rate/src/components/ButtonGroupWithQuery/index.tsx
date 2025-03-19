import { SelectItem } from '@/@types/QuoteForm';
import { ButtonGroup } from '@/components/Shared/ButtonGroup';
import { parseQueryParams } from '@/lib/utils';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export const ButtonGroupWithQuery = ({
  searchParams,
  pathname,
  filterBy,
  filterList,
  defaultFilterValue,
}: {
  searchParams: any;
  pathname: string;
  filterBy?: string;
  filterList: SelectItem[];
  defaultFilterValue: string;
}) => {
  const router = useRouter();
  const [filter, setFilter] = useState<string>(filterBy || '');

  useEffect(() => {
    if (!router.query.filterBy) {
      setFilter(defaultFilterValue);
    }
  }, [router]);

  useEffect(() => {
    if (!filter) {
      return;
    }

    const timeout = setTimeout(() => {
      router.push(
        `${pathname}?${parseQueryParams({
          searchParams,
          filter: ['filterBy', 'page'],
          add: [
            { key: 'page', value: '1' },
            { key: 'filterBy', value: filter },
          ],
        })}`,
      );
    }, 300);

    return () => {
      clearTimeout(timeout);
    };
  }, [filter]);

  return (
    <ButtonGroup
      className="max-w-[fit-content]"
      withQuery="filterBy"
      defaultValue={defaultFilterValue}
      options={filterList}
      onChange={(filterValue) => {
        setFilter(filterValue);
      }}
    ></ButtonGroup>
  );
};
