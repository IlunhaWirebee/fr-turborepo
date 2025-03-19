import { ArrowNarrowLeft, ArrowNarrowRight } from '@/components/Shared/Icons';
import { usePaginationRange, DOTS } from '@/hooks/usePaginationRange';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { Table } from '@tanstack/react-table';
import { scrollToSection } from '@/lib/helpers';
import { useSetPaginationPagesCount } from '@/hooks/usePaginationPagesCount';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/Shared/DropdownMenu';
import { Button } from '@/components/Shared/Button';
interface TanStackPaginationProps {
  table: Table<any>;
  tableScrollId: string;
}

export const TanStackPagination = ({ table, tableScrollId }: TanStackPaginationProps) => {
  const paginationRange = usePaginationRange({
    totalPageCount: table.getPageCount(),
    siblingCount: 1,
    currentPage: table.getState().pagination.pageIndex,
  });
  return (
    <div className="border-t border-gray-200 pt-5">
      <div className="w-full justify-center items-center flex relative gap-3">
        <Button
          variant={'pagination'}
          className="px-2.5 sm:px-3.5 h-9"
          onClick={() => {
            table.previousPage();
            scrollToSection(tableScrollId, 10);
          }}
          disabled={!table.getCanPreviousPage()}
        >
          <ArrowNarrowLeft className="w-5 h-5 text-gray-700" />

          <div className="text-slate-700 text-sm font-semibold font-['Inter'] leading-tight hidden sm:block">
            Previous
          </div>
        </Button>

        <ul
          className="w-auto justify-center items-center gap-0.5 flex"
          role="navigation"
          aria-label="Pagination"
        >
          {paginationRange &&
            paginationRange.map((pageNumber, index) => {
              if (pageNumber === DOTS) {
                return (
                  <li key={index} className="pagination-item dots">
                    &#8230;
                  </li>
                );
              }

              return (
                <li
                  key={index}
                  className={cn(
                    'w-10 h-10 self-stretch p-3 rounded-lg justify-center items-center flex text-gray-800 text-sm font-medium hover:bg-gray-100 cursor-pointer',
                    table.getState().pagination.pageIndex === pageNumber - 1 &&
                      'bg-gray-100 rounded-lg',
                  )}
                  onClick={() => {
                    table.setPageIndex(pageNumber - 1);
                    scrollToSection(tableScrollId, 10);
                  }}
                >
                  {pageNumber}
                </li>
              );
            })}
        </ul>

        <Button
          variant={'pagination'}
          className="px-2.5 sm:px-3.5 h-9"
          onClick={() => {
            table.nextPage();
            scrollToSection(tableScrollId, 10);
          }}
          disabled={!table.getCanNextPage()}
        >
          <div className="text-gray-700 text-sm font-semibold leading-tight hidden sm:block">
            Next
          </div>
          <ArrowNarrowRight className="w-5 h-5 text-gray-700" />
        </Button>

        <div className="md:block hidden absolute left-1 top-0">
          <ChangeItemsPerPage table={table} tableScrollId={tableScrollId} />
        </div>
      </div>
      <div className="md:hidden flex items-center justify-center mt-5">
        <ChangeItemsPerPage table={table} tableScrollId={tableScrollId} />
      </div>
    </div>
  );
};

const ChangeItemsPerPage = ({ table, tableScrollId }: TanStackPaginationProps) => {
  const { setPaginationPagesCount } = useSetPaginationPagesCount();
  const itemsPerPageOptions = [5, 10, 25, 50, 100];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={'pagination'} className="flex gap-1 items-center px-2.5 sm:px-3.5 h-9">
          <span>{table.getState().pagination.pageSize} per page</span>
          <ChevronDown className="w-3 h-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="z-[999]">
        <div>
          {itemsPerPageOptions.map((item) => {
            return (
              <DropdownMenuItem
                key={`item-${item}`}
                onClick={() => {
                  table.setPageSize(item);
                  scrollToSection(tableScrollId, 10);
                  setPaginationPagesCount(item);
                }}
              >
                <span>{item} per page</span>
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
