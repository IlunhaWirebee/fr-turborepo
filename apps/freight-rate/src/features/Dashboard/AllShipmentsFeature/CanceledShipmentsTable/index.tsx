import { Fragment, useMemo, useState } from 'react';
import {
  ShipmentsPaymentStatus,
  ShipmentsStatus,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { TanStackPagination } from '@/components/Shared/TanStackPagination';
import { ShipmentTableFilters } from '../ShipmentTableFilters';
import { RankingInfo } from '@tanstack/match-sorter-utils';
import Link from 'next/link';
import { useRecoilValue } from 'recoil';
import { paginationPageCount } from '@/states';
import { Table } from '@/components/Shared/Table';
import { Amount } from '@/components/Shared/Amount';
declare module '@tanstack/table-core' {
  interface FilterMeta {
    itemRank: RankingInfo;
  }
}
export const CanceledShipmentsTable = ({ shipmentList }) => {
  const columns = useMemo<any>(
    () => [
      {
        accessorKey: 'shipmentId',
        sortingFns: {
          myCustomSorting: (rowA: any, rowB: any, columnId: any): number =>
            rowA.getValue(columnId).value < rowB.getValue(columnId).value ? 1 : -1,
        },
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[101px] text-gray-600 px-3 flex justify-start">
            <span className="whitespace-normal min-w-[110px] block">ID / Type</span>
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[101px] flex items-center justify-start px-3">
            <div>
              <span className="underline underline-offset-2 text-indigo-500">
                {props.row.original.shipmentId}
              </span>
              <div className="text-sm text-gray-600 font-normal">
                {props.row.original.shipmentType}
              </div>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'deliveryDate',
        sortingFns: {
          myCustomSorting: (rowA: any, rowB: any, columnId: any): number =>
            rowA.getValue(columnId).value < rowB.getValue(columnId).value ? 1 : -1,
        },
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-2">
            Delivery date
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
            <div className={'text-sm text-gray-900 font-medium'}>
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
        accessorKey: 'pickupLocation',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full  min-w-[145px] text-gray-600 pr-2 pl-0">
            <span className="whitespace-normal block"> Pickup Location </span>
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col pr-2 pl-0">
            <div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.firstPickup.city}, {props.row.original.firstPickup.state},
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.firstPickup.zipCode}
              </div>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'dropOffLocation',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full  min-w-[145px] text-gray-600 pr-2 pl-0">
            <span className="whitespace-normal block">Drop-off Location</span>
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col pr-2 pl-0">
            <div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.lastDrop.city}, {props.row.original.lastDrop.state},
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {props.row.original.lastDrop.zipCode}
              </div>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'itemCatalog',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[105px] text-gray-600 px-2">
            Items info
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[105px] flex justify-center flex-col px-2">
            <ItemsInfo
              itemsInfo={props.getValue()}
              units={
                props.row.original.weightUnits === 'lbs'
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
          <Table.HeaderCellSimple className="w-full min-w-[80px] text-gray-600 pr-2 pl-1">
            Carrier
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[80px] flex justify-center flex-col px-0">
            <div className="flex items-center">
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild className="cursor-pointer">
                    <div>
                      <CarrierLogo
                        quoteRateData={{
                          carrierSCAC: props.row.original.carrierSCAC,
                          carrierName: props.row.original.carrierName,
                        }}
                        className="lg:w-auto lg:h-auto mb-0 max-w-[78px] max-h-[46px] min-h-[46px]"
                      />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className=" bg-gray-900 text-white">
                    <div className="max-w-[160px] bg-gray-900 text-white text-xs">
                      <div className="font-semibold">{props.row.original.carrierName}</div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'totalSell',
        enableSorting: true,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[101px] text-gray-600 px-2">
            Freight cost
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-2">
            <div className="flex items-center">
              <div className="text-sm text-gray-900 font-medium">
                <Amount
                  amount={props.getValue()}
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
          <Table.HeaderCellSimple className="w-full min-w-[143px] text-gray-600 px-2">
            Status
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[143px] flex gap-1 justify-start items-center px-0 pr-2">
            <ShipmentsStatus status={props.getValue()} />
          </Table.Cell>
        ),
        enableColumnFilter: true,
        filterFn: (row, id, filterStatuses) => {
          if (filterStatuses.length === 0) {
            return true;
          }
          return filterStatuses.includes(row.getValue(id));
        },
      },
      {
        accessorKey: 'paymentStatus',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[50px] text-gray-600 px-2">
            Payment status
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[50px] gap-1 flex justify-start items-center px-0 pr-2">
            <ShipmentsPaymentStatus status={props.getValue()} />
          </Table.Cell>
        ),
        enableColumnFilter: true,
        filterFn: (row, id, filterStatuses) => {
          if (filterStatuses.length === 0) {
            return true;
          }
          return filterStatuses.includes(row.getValue(id));
        },
      },
    ],
    [],
  );
  const defaultPagesCount = useRecoilValue(paginationPageCount);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnSort, setColumnSort] = useState([]);

  const table = useReactTable({
    data: shipmentList,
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
        className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-4"
        id="canceled-shipments"
      >
        <HeadingH4>Canceled Shipments</HeadingH4>
        <ShipmentTableFilters
          initialShipmentsList={shipmentList}
          setColumnFilters={setColumnFilters}
          columnFilters={columnFilters}
          hideFilters={true}
          setColumnSort={setColumnSort}
          columnSort={columnSort}
          sumOfAllFilteredItems={table.getPrePaginationRowModel().rows.length}
        />
      </div>

      <div className="p-1 -mx-1  overflow-x-auto">
        <Table className="rounded-xl ">
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.HeaderGroup
              key={headerGroup.id}
              className="rounded-t-[13px] grid grid-cols-[101px_100px_1fr_1fr_1fr_1fr_1fr_1fr_127px]"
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
            <Table.Row key={row.id}>
              <Link
                key={row.id}
                href={`/dashboard/all-shipments/${row.getGroupingValue('shipmentId')}`}
                className="border-b border-gray-200 bg-white group-last:rounded-b-[11px] grid grid-cols-[101px_100px_1fr_1fr_1fr_1fr_1fr_1fr_127px] group-hover:bg-gray-50 transition-colors duration-200 ease-in-out cursor-pointer"
              >
                {row.getVisibleCells().map((cell) => (
                  <>{flexRender(cell.column.columnDef.cell, cell.getContext())}</>
                ))}
              </Link>
            </Table.Row>
          ))}
        </Table>
      </div>
      <TanStackPagination table={table} tableScrollId="canceled-shipments" />
    </>
  );
};
