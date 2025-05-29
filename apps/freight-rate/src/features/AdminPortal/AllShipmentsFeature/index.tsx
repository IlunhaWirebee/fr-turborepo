import { ShipmentPaginationResponse } from '@/@types/admin-portal/Shipments';
import { ShipmentsResponse } from '@/@types/Shipments';
import { ButtonGroupWithQuery } from '@/components/ButtonGroupWithQuery';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { ItemsInfo } from '@/components/Dashboard/Quotes/ItemsInfo';
import {
  ShipmentsPaymentStatus,
  ShipmentsStatus,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import {
  cmKgFormWeightUnitsValue,
  inLbFormWeightUnitsValue,
} from '@/components/LineItems/Constants';
import { SearchWithQuery } from '@/components/SearchWithQuery';
import { Amount } from '@/components/Shared/Amount';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { PaginationUncontrolled } from '@/components/Shared/PaginationUncontrolled';
import { TableSkeleton } from '@/components/Shared/Skeleton';
import { Table } from '@/components/Shared/Table';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { fetcher } from '@/lib/fetcher';
import { buildQueryParams, cn } from '@/lib/utils';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Fragment } from 'react';
import useSWR from 'swr';

export const AllShipmentsFeature = () => {
  return (
    <div className="flex-1 overflow-hidden">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <>
              <HeadingH1 className="sm:text-3xl text-left">All shipments</HeadingH1>
            </>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>

      <AllShipmentsFeatureTable />
    </div>
  );
};
const AllShipmentsFeatureTable = () => {
  const router = useRouter();
  const { search, page, perPage, filterBy } = router.query;

  const { isLoading, data } = useSWR<ShipmentPaginationResponse>(
    `/api/v2/admin/get/getAllShipments?${buildQueryParams({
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
      <div className="flex mt-6 justify-between flex-wrap gap-2">
        <div>
          <ButtonGroupWithQuery
            filterList={[
              { value: 'all', label: 'All' },
              { value: 'Quote', label: 'Quote' },
              { value: 'Committed', label: 'Committed' },
              { value: 'Ready', label: 'Ready' },
              { value: 'Sent', label: 'Sent' },
              { value: 'Dispatched', label: 'Dispatched' },
              { value: 'In Transit', label: 'In Transit' },
              { value: 'Out for Delivery', label: 'Out for Delivery' },
              { value: 'Delivered', label: 'Delivered' },
              { value: 'Complete', label: 'Complete' },
              { value: 'Cancel', label: 'Canceled' },
            ]}
            defaultFilterValue="all"
            searchParams={{ page, perPage, filterBy, search }}
            pathname="/admin-portal/all-shipments"
            filterBy={filterBy as string}
          />
        </div>
        <SearchWithQuery
          search={(search as string) || ''}
          searchParams={{ search, page, perPage, filterBy }}
          pathname="/admin-portal/all-shipments"
          placeholder="Search by id, company id"
        />
      </div>
      {isLoading && <TableSkeleton list={Array.from(Array(10).keys())} />}
      {!isLoading && data && (
        <>
          <div className="p-1 -mx-1 overflow-x-auto">
            <Table className="rounded-xl">
              <AllShipmentsTableHeader />
              {data.data.map((row: ShipmentsResponse, index: number) => (
                <Fragment key={index}>
                  <Table.Row
                    key={row.id}
                    className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[95px_100px_1fr_1fr_78px_100px_85px_1fr_1fr_1fr_120px_1fr]"
                  >
                    <Table.Cell className="w-full min-w-[101px] flex items-center justify-start px-2">
                      <div>
                        <Link href={`/admin-portal/all-shipments/${row.shipmentId}`}>
                          <span className="underline underline-offset-2 text-indigo-500">
                            {row.shipmentId}
                          </span>
                        </Link>
                        <div className="text-sm text-gray-600 font-normal">{row.shipmentType}</div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
                      <div className={cn('text-sm text-gray-900 font-medium')}>
                        {row?.deliveryDate ? (
                          <>
                            <div>{format(new Date(row.deliveryDate), 'MMM d,')}</div>
                            <div>{format(new Date(row.deliveryDate), 'yyyy')}</div>
                          </>
                        ) : (
                          'N/A'
                        )}
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col px-2">
                      <div>
                        {row.firstPickup.city && row.firstPickup.state && (
                          <div className="text-sm text-gray-900 font-medium">
                            {row.firstPickup.city}, {row.firstPickup.state},
                          </div>
                        )}
                        <div className="text-sm text-gray-900 font-medium">
                          {row.firstPickup.zipCode}
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col px-2">
                      <div>
                        {row.lastDrop.city && row.lastDrop.state && (
                          <div className="text-sm text-gray-900 font-medium">
                            {row.lastDrop.city}, {row.lastDrop.state},
                          </div>
                        )}
                        <div className="text-sm text-gray-900 font-medium">
                          {row.lastDrop.zipCode}
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[78px] flex justify-center flex-col px-2">
                      <ItemsInfo
                        itemsInfo={row.itemCatalog}
                        units={
                          row.weightUnits === 'lbs'
                            ? inLbFormWeightUnitsValue
                            : cmKgFormWeightUnitsValue
                        }
                      />
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
                      <div className="flex items-center">
                        <div>
                          <CarrierLogo
                            quoteRateData={{
                              carrierSCAC: row.carrierSCAC,
                              carrierName: row.carrierName,
                            }}
                            className="lg:w-auto lg:h-auto mb-0 max-w-[90px] max-h-[46px] min-h-[46px]"
                          />
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[85px] flex justify-center flex-col px-2">
                      <div>
                        <div className="text-sm text-gray-900 font-medium">{row.companyId}</div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[130px] flex justify-center flex-col px-2">
                      <div>
                        <div className="text-sm text-gray-900 font-medium">
                          {row?.users?.length > 0 ? row.users[0].companyName : 'N/A'}
                        </div>
                      </div>
                    </Table.Cell>

                    <Table.Cell className="w-full min-w-[115px] flex justify-center flex-col px-2">
                      <div>
                        <Amount
                          amount={row.totalSell}
                          paddingAfterSuffix
                          coinsClassName="tabular-nums tracking-tight text-gray-900 font-medium"
                          bodyClassName="whitespace-nowrap text-gray-900 font-medium"
                        />
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[115px] gap-1 flex justify-start items-center px-0 pr-2">
                      <ShipmentsStatus status={row.status} />
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[60px] gap-1 flex justify-start items-center px-0 pr-2">
                      <ShipmentsPaymentStatus status={row.paymentStatus} />
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[180px] flex justify-center flex-col px-2">
                      <div>
                        <div className="text-sm text-gray-900 font-medium">
                          <div>{format(new Date(row.createdAt), 'MMM d, yyyy, h:mm a')}</div>
                        </div>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                </Fragment>
              ))}
              <PaginationUncontrolled
                lastPage={data.lastPage}
                page={data.page ? Number(page) : 1}
                perPage={data.perPage}
                pathname="/admin-portal/all-shipments"
                searchParams={data.searchParams}
              />
            </Table>
          </div>
        </>
      )}
    </>
  );
};
const AllShipmentsTableHeader = () => {
  return (
    <>
      <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[95px_100px_1fr_1fr_78px_100px_85px_1fr_1fr_1fr_120px_1fr]">
        <Table.HeaderCellSimple className="w-full min-w-[95px] text-gray-600 px-2">
          ID / Type
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-2">
          Delivery date
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full  min-w-[145px] text-gray-600 px-2 ">
          Pickup Location
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full  min-w-[145px] text-gray-600 px-2 ">
          Drop-off Location
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[78px] text-gray-600 px-2">
          Items info
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-2">
          Carrier
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[85px] text-gray-600 px-2">
          Company ID
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[130px] text-gray-600 px-2">
          Company name
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[115px] text-gray-600 px-2">
          Freight cost
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[115px] text-gray-600 px-2">
          Status
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[60px] text-gray-600 px-2">
          Payment status
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[180px] text-gray-600 px-2">
          Created at
        </Table.HeaderCellSimple>
      </Table.HeaderGroup>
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
