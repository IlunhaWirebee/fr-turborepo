import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
import Link from 'next/link';
import { ShipmentsResponse } from '@/@types/Shipments';
import { ItemsInfo } from '@/components/Dashboard/Quotes/ItemsInfo';
import {
  cmKgFormWeightUnitsValue,
  inLbFormWeightUnitsValue,
} from '@/components/LineItems/Constants';
import { ShipmentsStatus } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { Table } from '@/components/Shared/Table';
import { Amount } from '@/components/Shared/Amount';

export const ShipmentsList = ({
  shipmentsList,
  isExpired,
}: {
  shipmentsList: ShipmentsResponse[];
  isExpired?: boolean;
}) => {
  return (
    <>
      {shipmentsList.map((row, index) => {
        return (
          <Link
            href={`/dashboard/all-shipments/${row.shipmentId}`}
            className="group"
            key={`index_${index}_${row.shipmentId}`}
          >
            <Table.Row
              key={index}
              className="group-last:rounded-b-[11px] grid grid-cols-[101px_110px_180px_180px_105px_80px_101px_min-content] group-hover:bg-gray-50 transition-colors duration-200 ease-in-out cursor-pointer"
            >
              <Table.Cell className="w-full min-w-[101px] flex items-center justify-start px-3">
                <div>
                  <span className="underline underline-offset-2 text-indigo-500">
                    {row.shipmentId}
                  </span>
                  <div className="text-sm text-gray-600 font-normal">{row.shipmentType}</div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[110px] flex justify-center flex-col px-2">
                <div
                  className={cn('text-sm text-gray-900 font-medium', isExpired && 'text-error-600')}
                >
                  {row.deliveryDate ? format(new Date(row.deliveryDate), 'MMM d, yyyy') : 'N/A'}
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[180px] flex justify-center flex-col px-2">
                <div>
                  <div className="text-sm text-gray-900 font-medium">{row.pickupLocation}</div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[180px] flex justify-center flex-col px-2">
                <div>
                  <div className="text-sm text-gray-900 font-medium">{row.dropOffLocation}</div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[105px] flex justify-center flex-col px-2">
                <ItemsInfo
                  itemsInfo={row.itemCatalog}
                  units={
                    row.weightUnits === 'lbs' ? inLbFormWeightUnitsValue : cmKgFormWeightUnitsValue
                  }
                />
              </Table.Cell>
              <Table.Cell className="w-full min-w-[80px] flex justify-center flex-col px-1">
                <div className="flex items-center">
                  <TooltipProvider delayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger asChild className="cursor-pointer">
                        <div>
                          <CarrierLogo
                            quoteRateData={{
                              carrierSCAC: row.carrierSCAC,
                              carrierName: row.carrierName,
                            }}
                            className="lg:w-auto lg:h-auto mb-0 max-w-[90%] max-h-10 min-h-[46px]"
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="right" className=" bg-gray-900 text-white">
                        <div className="max-w-[160px] bg-gray-900 text-white text-xs">
                          <div className="font-semibold">{row.carrierName}</div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-2">
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 font-medium">
                    <Amount
                      amount={row.totalSell}
                      paddingAfterSuffix
                      coinsClassName="tabular-nums tracking-tight"
                      bodyClassName="whitespace-nowrap"
                    />
                  </div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[140px] flex justify-start items-center px-0">
                <ShipmentsStatus status={row.status} />
              </Table.Cell>
            </Table.Row>
          </Link>
        );
      })}
    </>
  );
};
