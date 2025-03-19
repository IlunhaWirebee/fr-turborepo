import { QuotesResponse } from '@/@types/Quotes';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { ItemsInfo } from '@/components/Dashboard/Quotes/ItemsInfo';
import { SearchWithQuery } from '@/components/SearchWithQuery';
import { Amount } from '@/components/Shared/Amount';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { PaginationUncontrolled } from '@/components/Shared/PaginationUncontrolled';
import { SearchSkeleton, TableSkeleton } from '@/components/Shared/Skeleton';
import { Table } from '@/components/Shared/Table';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { fetcher } from '@/lib/fetcher';
import { isExpiredQuote } from '@/lib/helpers';
import { buildQueryParams, cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useRouter } from 'next/router';
import useSWR from 'swr';

export const AllQuotesFeature = () => {
  return (
    <div className="flex-1 overflow-hidden">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <>
              <HeadingH1 className="sm:text-3xl text-left">Quotes</HeadingH1>
            </>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>

      <AllQuotesFeatureTable />
    </div>
  );
};
const AllQuotesFeatureTable = () => {
  const router = useRouter();
  const { search, page, perPage } = router.query;

  const { isLoading, data } = useSWR<{
    data: QuotesResponse[];
    searchParams: any;
    lastPage: number;
    page: number;
    perPage: number;
  }>(
    `/api/v2/admin/get/getAllQuotes?${buildQueryParams({
      page,
      perPage,
      search,
    })}`,
    fetcher,
    {},
  );

  return (
    <>
      {isLoading && (
        <>
          <SearchSkeleton />
          <TableSkeleton list={Array.from(Array(10).keys())} />
        </>
      )}

      {!isLoading && data && (
        <>
          <div className="flex mt-6 justify-end">
            <SearchWithQuery
              search={data.searchParams?.search || ''}
              searchParams={data.searchParams}
              pathname="/admin-portal/all-quotes"
            />
          </div>
          <div className="p-1 -mx-1 overflow-x-auto">
            <Table className="rounded-xl">
              <AllQuotesTableHeader />
              {data.data.map((row) => (
                <>
                  <Table.Row
                    key={row.id}
                    className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[95px_100px_1fr_1fr_78px_100px_85px_1fr_1fr]"
                  >
                    <Table.Cell className="w-full min-w-[95px] flex items-center justify-start px-2">
                      <div>
                        <div
                          className={cn(
                            'text-sm text-gray-600 font-normal',
                            row.shipmentType === 'ltl' && 'uppercase',
                          )}
                        >
                          {row.shipmentType}
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
                      <div
                        className={cn(
                          'text-sm text-gray-900 font-medium',
                          isExpiredQuote(row) && 'text-error-600',
                        )}
                      >
                        {row?.pickUpDate ? (
                          <>
                            <div>{format(new Date(row.pickUpDate), 'MMM d,')}</div>
                            <div>{format(new Date(row.pickUpDate), 'yyyy')}</div>
                          </>
                        ) : (
                          'N/A'
                        )}
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col px-2">
                      <div>
                        {row.originCity && row.originState && (
                          <div className="text-sm text-gray-900 font-medium">
                            {row.originCity}, {row.originState},
                          </div>
                        )}
                        <div className="text-sm text-gray-900 font-medium">{row.originZip}</div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[145px] flex justify-center flex-col px-2">
                      <div>
                        {row.destinationCity && row.destinationState && (
                          <div className="text-sm text-gray-900 font-medium">
                            {row.destinationCity}, {row.destinationState},
                          </div>
                        )}
                        <div className="text-sm text-gray-900 font-medium">
                          {row.destinationZip}
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[78px] flex justify-center flex-col px-2">
                      <ItemsInfo itemsInfo={row.itemCatalog} units={row.units} />
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
                      <div className="flex items-center">
                        <div>
                          <CarrierLogo
                            quoteRateData={{
                              carrierSCAC: row.rateQuotes[0].carrierSCAC,
                              carrierName: row.rateQuotes[0].carrierName,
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

                    <Table.Cell className="w-full min-w-[115px] flex justify-center flex-col px-2">
                      <div>
                        <Amount
                          amount={row.rateQuotes.reduce((acc, quote) => acc + quote.priceTotal, 0)}
                          paddingAfterSuffix
                          coinsClassName="tabular-nums tracking-tight text-gray-900 font-medium"
                          bodyClassName="whitespace-nowrap text-gray-900 font-medium"
                        />
                      </div>
                    </Table.Cell>
                    <Table.Cell className="w-full min-w-[210px] flex justify-center flex-col px-2">
                      <div>
                        <div className="text-sm text-gray-900 font-medium">
                          <div>{format(new Date(row.createdAt), 'MMM d, yyyy, h:mm a')}</div>
                        </div>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                </>
              ))}
              <PaginationUncontrolled
                lastPage={data.lastPage}
                page={data.page ? Number(page) : 1}
                perPage={data.perPage}
                pathname="/admin-portal/all-quotes"
                searchParams={data.searchParams}
              />
            </Table>
          </div>
        </>
      )}
    </>
  );
};
const AllQuotesTableHeader = () => {
  return (
    <>
      <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[95px_100px_1fr_1fr_78px_100px_85px_1fr_1fr]">
        <Table.HeaderCellSimple className="w-full min-w-[95px] text-gray-600 px-2">
          Type
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-2">
          Ship date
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
        <Table.HeaderCellSimple className="w-full min-w-[115px] text-gray-600 px-2">
          Estimated Cost
        </Table.HeaderCellSimple>
        <Table.HeaderCellSimple className="w-full min-w-[210px] text-gray-600 px-2">
          Created at
        </Table.HeaderCellSimple>
      </Table.HeaderGroup>
    </>
  );
};

export const AdditionalChargeStatus = ({ status }) => {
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
