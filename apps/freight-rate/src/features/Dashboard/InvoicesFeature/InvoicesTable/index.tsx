import { InvoiceItem } from '@/@types/Invoice';
import { Fragment, useMemo } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { RankingInfo } from '@tanstack/match-sorter-utils';
import Link from 'next/link';
import { format } from 'date-fns';
import { RenderInvoicePDF } from '../RenderInvoicePDF';
import { TanStackPagination } from '@/components/Shared/TanStackPagination';
import { useRecoilValue } from 'recoil';
import { paginationPageCount } from '@/states';
import { Table } from '@/components/Shared/Table';
import { Amount } from '@/components/Shared/Amount';
declare module '@tanstack/table-core' {
  interface FilterMeta {
    itemRank: RankingInfo;
  }
}

export const InvoicesTable = ({ invoices }: { invoices: InvoiceItem[] }) => {
  const columns = useMemo<any>(
    () => [
      {
        accessorKey: 'shipmentId',

        header: (
          <Table.HeaderCellSimple className="w-full min-w-[123px] text-gray-600 px-3 flex justify-start">
            Shipment ID
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[123px] flex items-center justify-start px-4">
            <div className="text-sm text-indigo-500 font-normal uppercase underline">
              <Link href={`/dashboard/all-shipments/${props.getValue()}`}>{props.getValue()}</Link>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'invoiceNumber',

        header: (
          <Table.HeaderCellSimple className="w-full min-w-[160px] text-gray-600 px-4">
            Invoice number
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[160px]  px-4">
            <div className="text-sm text-indigo-500 font-normal uppercase underline">
              <Link href={`/dashboard/all-shipments/${props.row.original.shipmentId}`}>
                {props.getValue()}
              </Link>
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'paymentType',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full  min-w-[125px] text-gray-600 px-4 ">
            Payment
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[125px] flex justify-center flex-col px-4">
            <div className="text-sm text-gray-900 font-medium">{props.getValue()}</div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'invoiceDate',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[120px] text-gray-600 px-2">
            Date
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[120px] flex justify-center flex-col px-2 ">
            <div className="text-sm text-gray-900 font-medium">
              {format(new Date(props.getValue()), 'MMM d, yyyy')}
            </div>
          </Table.Cell>
        ),
      },
      {
        accessorKey: 'totalAmount',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[101px] text-gray-600 px-4">
            Amount
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-4">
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
        accessorKey: 'downloadBtn',
        enableSorting: false,
        header: (
          <Table.HeaderCellSimple className="w-full min-w-[72px] text-gray-600 px-2">
            {' '}
          </Table.HeaderCellSimple>
        ),
        cell: (props) => (
          <Table.Cell className="w-[72px] min-w-[72px] flex justify-center items-center gap-1  p-0">
            <>
              <RenderInvoicePDF
                invoiceId={props.row.original.invoiceId}
                shipmentId={props.row.original.shipmentId}
                isCreatedFromTaiAfterSync={props.row.original.isCreatedFromTaiAfterSync}
              />
            </>
          </Table.Cell>
        ),
      },
    ],
    [],
  );
  const defaultPagesCount = useRecoilValue(paginationPageCount);
  const table = useReactTable({
    data: invoices,
    columns,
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
      <div className="p-1 -mx-1  overflow-x-auto" id="invoices-table">
        <Table className="rounded-xl ">
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.HeaderGroup
              key={headerGroup.id}
              className="rounded-t-[13px] grid grid-cols-[150px_1fr_1fr_150px_150px_72px]"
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
              className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[150px_1fr_1fr_150px_150px_72px]"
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
      <TanStackPagination table={table} tableScrollId="invoices-table" />
    </>
  );
};
