import { parseQueryParams } from '@/lib/utils';
import { useRouter } from 'next/router';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../Tooltip';
import { Select } from '../Select';
import { Button } from '../Button';
import { ArrowLeft, ArrowRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export const PaginationUncontrolled = ({
  lastPage,
  pathname,
  page,
  perPage,
  searchParams,
}: {
  lastPage?: number;
  pathname: string;
  page?: number;
  perPage?: number;
  searchParams?: Record<string, string | string[] | number>;
}) => {
  const router = useRouter();
  const queryFirst = parseQueryParams({
    searchParams,
    filter: ['page'],
  });

  const pagination = getPagination(page ?? 1, lastPage ?? 0);

  const queryLast = parseQueryParams({
    searchParams,
    filter: ['page'],
    add: [{ key: 'page', value: `${lastPage}` }],
  });

  const queryBack = parseQueryParams({
    searchParams,
    filter: ['page'],
    add: [{ key: 'page', value: (Number(page) - 1).toString() }],
  });

  const queryNext = parseQueryParams({
    searchParams,
    filter: ['page'],
    add: [{ key: 'page', value: (Number(page) + 1).toString() }],
  });

  return (
    <TooltipProvider delayDuration={0}>
      <div className="z-10 rounded-b-xl flex items-center justify-between gap-2 pt-3 pb-4 px-6 bg-white shadow-table sticky bottom-0 left-0 right-0">
        {lastPage !== 0 ? (
          <div className="flex items-center gap-2 flex-none">
            <Select
              onChange={(name, value) => {
                router.push(
                  `${pathname}?${parseQueryParams({
                    searchParams,
                    filter: ['page', 'perPage'],
                    add: [{ key: 'perPage', value: value }],
                  })}`,
                );
              }}
              value={perPage}
              values={[
                {
                  value: 10,
                  label: '10 per page',
                },
                {
                  value: 25,
                  label: '25 per page',
                },
                {
                  value: 50,
                  label: '50 per page',
                },
                {
                  value: 100,
                  label: '100 per page',
                },
              ]}
            />
          </div>
        ) : null}
        <div className="w-full flex justify-center">
          <div className="flex gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  href={`${pathname}?${queryFirst.toString()}`}
                  size="sm"
                  variant="secondary-gray"
                  disabled={page === 1 || lastPage === 0}
                >
                  <ChevronsLeft className="w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>First page</TooltipContent>
            </Tooltip>
            <Button
              href={`${pathname}?${queryBack.toString()}`}
              size="sm"
              variant="secondary-gray"
              disabled={page === 1 || lastPage === 0}
            >
              <ArrowLeft className="w-4" />
              Previous
            </Button>
          </div>

          <div className="flex gap-2 mx-2">
            {pagination.map(({ link, title }, index) =>
              link ? (
                <Button
                  key={`${title}-${index}`}
                  href={`${pathname}?${parseQueryParams({
                    searchParams,
                    filter: ['page'],
                    add: [{ key: 'page', value: `${link}` }],
                  }).toString()}`}
                  size="sm"
                  variant={link === page ? 'secondary' : 'secondary-gray'}
                  disabled={link === undefined}
                >
                  {title}
                </Button>
              ) : (
                <span
                  key={`${title}-${index}`}
                  className="flex h-full w-[36px] flex-none justify-center text-gray-400 items-center mt-2"
                >
                  ...
                </span>
              ),
            )}
          </div>

          <div className="flex gap-2">
            <Button
              href={`${pathname}?${queryNext.toString()}`}
              size="sm"
              variant="secondary-gray"
              disabled={lastPage === page || lastPage === 0}
            >
              Next
              <ArrowRight className="w-4" />
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  href={`${pathname}?${queryLast.toString()}`}
                  size="sm"
                  variant="secondary-gray"
                  disabled={lastPage === page || lastPage === 0}
                >
                  <ChevronsRight className="w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Last page</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <div className="w-[120px] flex-none"></div>
      </div>
    </TooltipProvider>
  );
};
function getPagination(currentPage: number, totalPages: number) {
  const pagination: {
    link?: number;
    title: string;
  }[] = [];

  // Always include the first page
  pagination.push({ link: 1, title: '1' });

  if (totalPages <= 1) {
    return pagination;
  }

  // First 4 pages
  if (currentPage <= 4 || totalPages <= 5) {
    for (let i = 2; i <= Math.min(5, totalPages); i++) {
      pagination.push({ link: i, title: i.toString() });
    }
    if (totalPages > 5) {
      pagination.push({ title: '...' });
      pagination.push({ link: totalPages, title: totalPages.toString() });
    }

    return pagination;
  }

  // Anywhere in the middle
  if (currentPage >= 5 && currentPage <= totalPages - 4) {
    pagination.push({ title: '...' });
    for (let i = currentPage - 1; i <= currentPage + 1; i++) {
      pagination.push({ link: i, title: i.toString() });
    }
    pagination.push({ title: '...' });
    pagination.push({ link: totalPages, title: totalPages.toString() });
    return pagination;
  }

  // Last 4 pages
  pagination.push({ title: '...' });
  for (let i = totalPages - 4; i <= totalPages; i++) {
    pagination.push({ link: i, title: i.toString() });
  }

  return pagination;
}
