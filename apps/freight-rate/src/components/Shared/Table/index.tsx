import { Button } from '@/components/Shared/Button';
import { Select } from '@/components/Shared/Select';
import { usePaginationCount } from '@/hooks/usePaginationCount';
import { cn } from '@/lib/utils';
import { rankItem } from '@tanstack/match-sorter-utils';
import {
  FilterFn,
  flexRender,
  Header as TableHeader,
  Table as TanstackTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);

  addMeta({
    itemRank,
  });

  return itemRank.passed;
};

export const Header = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="grid grid-cols-12 bg-gray-50 border-t border-b border-gray-200">{children}</div>
  );
};

const HeaderGroup = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn('flex bg-gray-25 border-b border-gray-200 sticky top-0', className)}>
    {children}
  </div>
);

export const HeaderCell = ({ header }: { header: TableHeader<any, any> }) => {
  return (
    <div
      className={cn(
        'col-span-4',
        header.column.getCanSort() ? 'cursor-pointer select-none' : '',
        'h-[44px] py-3 pr-12px pl-6 pr-3 text-gray-600 font-medium text-xs flex items-center',
      )}
      {...{
        onClick: header.column.getToggleSortingHandler(),
      }}
    >
      {header.isPlaceholder ? null : (
        <>
          <div className="flex items-center gap-[7px]">
            {flexRender(header.column.columnDef.header, header.getContext())}
            {{
              asc: <ArrowDown className="w-4" />,
              desc: <ArrowUp className="w-4" />,
            }[header.column.getIsSorted() as string] ?? null}
          </div>
        </>
      )}
    </div>
  );
};

export const HeaderCellSimple = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) => {
  return (
    <div
      className={cn(
        'h-[44px] py-3 pr-12px pl-6 pr-6 text-black font-medium text-xs flex items-center',
        className,
      )}
    >
      <div className="flex items-center gap-[7px] whitespace-pre">{children}</div>
    </div>
  );
};

const Row = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return <div className={cn('border-b border-gray-200 bg-white flex', className)}>{children}</div>;
};

const Cell = ({ children, className }) => {
  return (
    <div className={cn('px-6 py-[26px] h-[72px] text-gray-600 text-sm text-left', className)}>
      {children}
    </div>
  );
};

const TableBody = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return (
    <div
      className={cn(
        'grid relative border-t border-l border-r border-gray-200 rounded-t-xl overflow-auto shadow-table',
        className,
      )}
    >
      {children}
    </div>
  );
};

const PaginationControlled = ({ table }: { table: TanstackTable<any> }) => {
  const { perPage, setCount } = usePaginationCount();

  useEffect(() => {
    table.setPageSize(perPage);
  }, [perPage, table]);

  return (
    <div className="flex items-center justify-between gap-2 pt-3 pb-4 px-6 bg-white relative z-10 rounded-b-xl shadow-table">
      <Button
        size="sm"
        variant="secondary-gray"
        onClick={() => table.previousPage()}
        disabled={!table.getCanPreviousPage()}
      >
        <ArrowLeft className="w-4" />
        Previous
      </Button>

      {table.getPageCount() ? (
        <div className="flex items-center gap-2">
          <div className="text-gray-700 text-sm">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </div>
          <Select
            onChange={(name, value) => {
              table.setPageSize(value);
              setCount(value);
            }}
            value={table.getState().pagination.pageSize}
            values={[
              {
                value: 10,
                label: '10 per page',
              },
              {
                value: 20,
                label: '20 per page',
              },
              {
                value: 30,
                label: '30 per page',
              },
              {
                value: 40,
                label: '40 per page',
              },
              {
                value: 50,
                label: '50 per page',
              },
            ]}
          />
        </div>
      ) : null}

      <Button
        size="sm"
        variant="secondary-gray"
        onClick={() => table.nextPage()}
        disabled={!table.getCanNextPage()}
      >
        Next
        <ArrowRight className="w-4" />
      </Button>
    </div>
  );
};

const Pagination = ({
  page,
  lastPage,
  setPage,
}: {
  lastPage: number;
  page: number;
  setPage: (page: number) => void;
}) => {
  return (
    <div className="relative z-10 rounded-b-xl flex items-center justify-between gap-2 pt-3 pb-4 px-6 bg-white shadow-table">
      <Button
        size="sm"
        variant="secondary-gray"
        onClick={() => setPage(page - 1)}
        disabled={page === 1 || lastPage === 0}
      >
        <ArrowLeft className="w-4" />
        Previous
      </Button>

      {lastPage !== 0 ? (
        <div className="text-gray-700 text-sm">
          Page {page} of {lastPage}
        </div>
      ) : null}

      <Button
        size="sm"
        variant="secondary-gray"
        onClick={() => setPage(page + 1)}
        disabled={lastPage === page || lastPage === 0}
      >
        Next
        <ArrowRight className="w-4" />
      </Button>
    </div>
  );
};

const PaginationUncontrolled = ({ lastPage, pathname }) => {
  const router = useRouter();
  const page = Number(router.query.page) || 1;
  const { perPage, setCount } = usePaginationCount();

  return (
    <div className="relative z-10 rounded-b-xl flex items-center justify-between gap-2 pt-3 pb-4 px-6 bg-white shadow-table">
      <Button
        href={{
          pathname,
          query: {
            ...router.query,
            page: page - 1,
          },
        }}
        size="sm"
        variant="secondary-gray"
        disabled={page === 1 || lastPage === 0}
      >
        <ArrowLeft className="w-4" />
        Previous
      </Button>

      {lastPage !== 0 ? (
        <div className="flex items-center gap-2">
          <div className="text-gray-700 text-sm">
            Page {page} of {lastPage}
          </div>
          <Select
            onChange={(name, value) => {
              const query = new URLSearchParams('');
              Object.entries(router.query).forEach(([key, value]) => {
                if (key !== 'page' && key !== 'perPage') {
                  query.append(key, value as string);
                }
              });
              setCount(value as number);
              query.append('perPage', value);
              router.push(`${pathname}?${query.toString()}`);
            }}
            value={perPage}
            values={[
              {
                value: 10,
                label: '10 per page',
              },
              {
                value: 20,
                label: '20 per page',
              },
              {
                value: 30,
                label: '30 per page',
              },
              {
                value: 40,
                label: '40 per page',
              },
              {
                value: 50,
                label: '50 per page',
              },
            ]}
          />
        </div>
      ) : null}

      <Button
        href={{
          pathname,
          query: {
            ...router.query,
            page: page + 1,
          },
        }}
        size="sm"
        variant="secondary-gray"
        disabled={lastPage === page || lastPage === 0}
      >
        Next
        <ArrowRight className="w-4" />
      </Button>
    </div>
  );
};

const Title = ({ children }: { children: React.ReactNode }) => {
  return <div className="text-gray-700 text-lg font-semibold">{children}</div>;
};

export const Table = Object.assign(TableBody, {
  Header,
  HeaderGroup,
  HeaderCell,
  Title,
  Row,
  Cell,
  Pagination,
  PaginationControlled,
  PaginationUncontrolled,
  HeaderCellSimple,
});
