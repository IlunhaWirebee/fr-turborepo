import { Fragment, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { ItemsInfo } from '@/components/Dashboard/Quotes/ItemsInfo';
import {
  cmKgFormWeightUnitsValue,
  inLbFormWeightUnitsValue,
} from '@/components/LineItems/Constants';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { TanStackPagination } from '@/components/Shared/TanStackPagination';
import { RankingInfo } from '@tanstack/match-sorter-utils';
import { QuotesTableFilters } from '../QuotesTableFilters';
import { cn } from '@/lib/utils';
import { QuoteActionButton } from '../QuotesList';
import { Button } from '@/components/Shared/Button';
import { useRecoilValue } from 'recoil';
import { paginationPageCount } from '@/states';
import { isExpiredQuote } from '@/lib/helpers';
import { Table } from '@/components/Shared/Table';
import { Amount } from '@/components/Shared/Amount';
import { Trash } from '@/components/Shared/Icons';
declare module '@tanstack/table-core' {
  interface FilterMeta {
    itemRank: RankingInfo;
  }
}
export const QuotesTable = ({
  quotesList,
  setInitialValues,
  setDeleteModalState,
}: {
  quotesList: any;
  setInitialValues: (value: any) => void;
  setDeleteModalState: (value: boolean) => void;
}) => {
  const columns = useMemo<any>(
    () => [
      {
        accessorKey: 'shipmentType',

        header: (
          <Table.HeaderCellSimple className="w-full min-w-[95px] text-gray-600 px-3 flex justify-start">
            <div className="flex flex-wrap gap-0.5">Type</div>
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[95px] flex items-center justify-start px-3">
            <div>
              <div
                className={cn(
                  'text-sm text-gray-600 font-normal',
                  props.row.original.shipmentType === 'ltl' && 'uppercase',
                )}
              >
                {props.row.original.shipmentType}
              </div>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'pickUpDate',
        sortingFn: 'datetime',
        enableSorting: true,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-1">
            Ship date
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
            <div
              className={cn(
                'text-sm text-gray-900 font-medium',
                isExpiredQuote(props.row.original) && 'text-error-600',
              )}
            >
              {props.getValue() ? (
                <>
                  <div>{format(new Date(props.getValue()), 'MMM d,')}</div>
                  <div>{format(new Date(props.getValue()), 'yyyy')}</div>
                </>
              ) : (
                'N/A'
              )}
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'origin',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full  min-w-[145px] text-gray-600 px-2 ">
            <span className="whitespace-normal block"> Pickup Location </span>
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col px-2">
            <div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.originCity}, {props.row.original.originState},
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.originZip}
              </div>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'destination',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full  min-w-[145px] text-gray-600 px-2 ">
            <span className="whitespace-normal block">Drop-off Location</span>
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col px-2">
            <div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.destinationCity}, {props.row.original.destinationState},
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.destinationZip}
              </div>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'itemCatalog',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[78px] text-gray-600 px-2">
            Items info
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[78px] flex justify-center flex-col px-2">
            <ItemsInfo
              itemsInfo={props.getValue()}
              units={
                props.row.original.units === 'in/lb'
                  ? inLbFormWeightUnitsValue
                  : cmKgFormWeightUnitsValue
              }
            />
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'carrierSCAC',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[80px] text-gray-600 px-2">
            Carrier
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[80px] flex justify-center flex-col px-1">
            <div className="flex items-center">
              <div>
                <CarrierLogo
                  quoteRateData={{
                    carrierSCAC: props.row.original.rateQuotes[0].carrierSCAC,
                    carrierName: props.row.original.rateQuotes[0].carrierName,
                  }}
                  className="lg:w-auto lg:h-auto mb-0 max-w-[78px] max-h-[46px] min-h-[46px]"
                />
              </div>
            </div>
          </Table.Cell>
        ),
        filterFn: (row, id, filterItems) => {
          if (filterItems.length === 0) {
            return true;
          }
          return filterItems.includes(row.original.rateQuotes[0].carrierSCAC);
        },
      },
      {
        accessorKey: 'totalSell',
        sortingFn: 'alphanumeric',
        enableSorting: true,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[110px] text-gray-600 px-2">
            Estimated Cost
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-2">
            <div className="flex items-center">
              <div className="text-sm text-gray-900 font-medium">
                <Amount
                  amount={props.row.original.rateQuotes[0].priceTotal}
                  paddingAfterSuffix
                  coinsClassName="tabular-nums tracking-tight"
                  bodyClassName="whitespace-nowrap"
                />
              </div>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'status',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[60px] text-gray-600 px-2">
            Actions
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[60px] flex justify-center flex-col px-0">
            <QuoteActionButton
              quoteAction={isExpiredQuote(props.row.original) ? 'expired' : 'book'}
              quote={props.row.original}
            />
          </Table.Cell>
        ),
        enableColumnFilter: true,
      },
      {
        accessorKey: 'deleteBtn',
        enableSorting: false,
        header: <></>,
        cell: (props) => (
          <>
            <Table.Cell className="w-[50px] min-w-[50px] flex justify-center items-center gap-1 px-2">
              <>
                <Button
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none"
                  variant="secondary"
                  onClick={() => {
                    setDeleteModalState(true);
                    setInitialValues(props.row.original);
                  }}
                >
                  <Trash className="w-5 h-5 text-gray-600" />
                </Button>
              </>
            </Table.Cell>
          </>
        ),
        enableColumnFilter: true,
      },
    ],
    [],
  );

  const [columnFilters, setColumnFilters] = useState([]);
  const [columnSort, setColumnSort] = useState<any>([]);
  const defaultPagesCount = useRecoilValue(paginationPageCount);
  const table = useReactTable({
    data: quotesList,
    columns,
    state: {
      columnFilters,
      sorting: columnSort,
    },
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: defaultPagesCount,
      },
    },
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <div
        className="flex items-start sm:items-center justify-end flex-col sm:flex-row gap-4"
        id="active-quotes"
      >
        <QuotesTableFilters
          initialQuotesList={quotesList}
          setColumnFilters={setColumnFilters}
          columnFilters={columnFilters}
          hideFilters={false}
          setColumnSort={setColumnSort}
          sumOfAllFilteredItems={table.getPrePaginationRowModel().rows.length}
        />
      </div>

      <div className="p-1 -mx-1  overflow-x-auto">
        <Table className="rounded-xl ">
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.HeaderGroup
              key={headerGroup.id}
              className="rounded-t-[13px] grid grid-cols-[95px_100px_1fr_1fr_1fr_1fr_1fr_60px_50px]"
            >
              {headerGroup.headers.map((header) => (
                <Fragment key={header.id}>
                  {typeof header.column.columnDef.header === 'function'
                    ? header.column.columnDef.header(header.getContext())
                    : header.column.columnDef.header}
                </Fragment>
              ))}
            </Table.HeaderGroup>
          ))}
          {table.getRowModel().rows.map((row) => (
            <Table.Row
              key={row.id}
              className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[95px_100px_1fr_1fr_1fr_1fr_1fr_60px_50px]"
            >
              {row.getVisibleCells().map((cell) => (
                <Fragment key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </Fragment>
              ))}
            </Table.Row>
          ))}
        </Table>
      </div>
      <TanStackPagination table={table} tableScrollId="active-quotes" />
    </>
  );
};
