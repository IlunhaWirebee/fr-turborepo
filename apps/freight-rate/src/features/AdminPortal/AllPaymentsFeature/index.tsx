import { PaymentsPaginationResponse, PaymentsRowData } from '@/@types/admin-portal/Payments';
import { ButtonGroupWithQuery } from '@/components/ButtonGroupWithQuery';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import {
  shipmentPaymentStatuses,
  ShipmentsPaymentStatus,
  ShipmentsStatus,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { TooltipRowProvider } from '@/components/Dashboard/TooltipRowProvider';
import { SearchWithQuery } from '@/components/SearchWithQuery';
import { Amount } from '@/components/Shared/Amount';
import { PaginationUncontrolled } from '@/components/Shared/PaginationUncontrolled';
import { TableSkeleton } from '@/components/Shared/Skeleton';
import { Table } from '@/components/Shared/Table';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { DWOLLA_PROCESSED_STATUS } from '@/constants/dwolla';
import { fetcher } from '@/lib/fetcher';
import { capitalizeFirstLetter } from '@/lib/helpers';
import { buildQueryParams, cn } from '@/lib/utils';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Fragment } from 'react';
import useSWR from 'swr';

export const AllPaymentsFeature = () => {
  return (
    <div className="flex-1 overflow-hidden">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <>
              <HeadingH1 className="sm:text-3xl text-left">Payments</HeadingH1>
            </>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>

      <AllPaymentsTable />
    </div>
  );
};

const COMPANY_NAME_MAX_CHARS = 13;
const PAID_BY_MAX_CHARS_TOOLTIP = 10;

const AllPaymentsTable = () => {
  const router = useRouter();
  const { search, page, perPage, filterBy } = router.query;

  const { isLoading, data } = useSWR<PaymentsPaginationResponse>(
    `/api/v2/admin/get/getAllPayments?${buildQueryParams({
      page,
      perPage,
      search,
      filterBy,
    })}`,
    fetcher,
    {},
  );
  return (
    <>
      <>
        <div className="flex mt-6 justify-end">
          <ButtonGroupWithQuery
            filterList={[
              { value: 'all', label: 'All' },
              { value: 'paid', label: 'Paid' },
              { value: 'unpaid', label: 'Unpaid' },
              { value: 'refunded', label: 'Refunded' },
              { value: 'pending', label: 'Pending' },
              { value: 'failed', label: 'Failed' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            defaultFilterValue="all"
            searchParams={{ page, perPage, filterBy, search }}
            pathname="/admin-portal/all-payments"
            filterBy={filterBy as string}
          />
          <SearchWithQuery
            search={(search as string) || ''}
            searchParams={{ page, perPage, filterBy, search }}
            pathname="/admin-portal/all-payments"
            placeholder="Search by shipment id, company id"
          />
        </div>
        {isLoading && <TableSkeleton list={Array.from(Array(10).keys())} />}
        {!isLoading && data && (
          <div className="p-1 -mx-1 overflow-x-auto">
            <Table className="rounded-xl">
              <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[90px_85px_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr]">
                <Table.HeaderCellSimple className="w-full min-w-[90px] text-gray-600 px-2">
                  Shipment ID
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[85px] text-gray-600 px-2">
                  Company ID
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[130px] text-gray-600 px-2">
                  Company name
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[90px] text-gray-600 px-2">
                  PayGate
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-2">
                  Status
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[150px] text-gray-600 px-2">
                  Shipment status
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-2">
                  Amount
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-2">
                  Paid by
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[240px] text-gray-600 px-2">
                  Transaction ID
                </Table.HeaderCellSimple>
                <Table.HeaderCellSimple className="w-full min-w-[200px] text-gray-600 px-2">
                  Created at
                </Table.HeaderCellSimple>
              </Table.HeaderGroup>
              {data.data.map((row: PaymentsRowData, index: number) => {
                const getRowStatus = (row) => {
                  if (row.refundedAmount > 0) {
                    return shipmentPaymentStatuses.refunded;
                  }
                  if (row.status === DWOLLA_PROCESSED_STATUS) {
                    return shipmentPaymentStatuses.paid;
                  }
                  return capitalizeFirstLetter(row.status);
                };

                return (
                  <Fragment key={index}>
                    <Table.Row
                      key={index}
                      className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[90px_85px_1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr]"
                    >
                      <Table.Cell className="w-full min-w-[90px] flex items-center px-2">
                        <div className="flex items-center">
                          <Link href={`/admin-portal/all-shipments/${row.shipmentId}`}>
                            <span className="underline underline-offset-2 text-indigo-500">
                              {row.shipmentId}
                            </span>
                          </Link>
                        </div>
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[85px] flex justify-center flex-col px-2">
                        <div>
                          <div className="text-sm text-gray-900 font-medium">{row.companyId}</div>
                        </div>
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[130px] flex justify-center flex-col px-2">
                        <TooltipRowProvider
                          string={row.companyName}
                          maxLength={COMPANY_NAME_MAX_CHARS}
                        />
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[90px] flex justify-center flex-col px-2">
                        <div>
                          <div className="text-sm text-gray-900 font-medium capitalize">
                            {row.paymentProcessor}
                          </div>
                        </div>
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
                        <ShipmentsPaymentStatus status={getRowStatus(row)} />
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[150px] flex justify-center flex-col px-2">
                        <ShipmentsStatus status={row.shipmentStatus} />
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
                        <div>
                          <Amount
                            amount={
                              row.status === shipmentPaymentStatuses.refunded
                                ? row.refundedAmount
                                : row.amount
                            }
                            paddingAfterSuffix
                            coinsClassName="tabular-nums tracking-tight text-gray-900 font-medium"
                            bodyClassName="whitespace-nowrap text-gray-900 font-medium"
                          />
                        </div>
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
                        <TooltipRowProvider
                          string={row.paidByName}
                          maxLength={PAID_BY_MAX_CHARS_TOOLTIP}
                        />
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[240px] flex justify-center flex-col px-2">
                        <div className="text-sm text-gray-900 font-medium">{row.transactionId}</div>
                      </Table.Cell>
                      <Table.Cell className="w-full min-w-[200px] flex justify-center flex-col px-2">
                        <div>
                          <div className="text-sm text-gray-900 font-medium">
                            <div>{format(new Date(row.createdAt), 'MMM d, yyyy, h:mm a')}</div>
                          </div>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  </Fragment>
                );
              })}

              <PaginationUncontrolled
                lastPage={data.lastPage}
                page={data.page ? Number(page) : 1}
                perPage={data.perPage}
                pathname="/admin-portal/all-payments"
                searchParams={data.searchParams}
              />
            </Table>
          </div>
        )}
      </>
    </>
  );
};

export const AdditionalChargeStatus = ({ status }: { status: string }) => {
  const statusStyles = {
    Paid: 'bg-success-50 text-success-700 hover:text-success-800',
    Pending: 'bg-[#FFF1F3] text-[#C01048] hover:opacity-80',
  };
  return (
    <div
      className={cn(
        'flex gap-2 px-2 py-0.5 font-medium rounded-[16px] text-xs text-center justify-center w-auto items-center whitespace-pre',
        statusStyles[status],
      )}
    >
      {status}
    </div>
  );
};
