import { Button } from '@/components/Shared/Button';
import { ShipmentsTableHeader } from '../ShipmentsTableHeader';
import { FilterLines } from '@/components/Shared/Icons';
import { Table } from '@/components/Shared/Table';

export const ShipmentsSkeleton = ({ shipmentList }) => {
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="w-28 h-6 bg-gray-200 animate-pulse rounded-md "></div>
        <div className="flex gap-4">
          <Button
            variant="secondary-gray"
            onClick={() => {}}
            className="flex gap-2 items-center pointer-events-none opacity-80"
          >
            <FilterLines className="w-5 h-5 max-w-[20px]" />
            More filters
          </Button>
          <Button
            variant="secondary-gray"
            onClick={() => {}}
            className="flex gap-2 items-center pointer-events-none opacity-80"
          >
            <FilterLines className="w-5 h-5 max-w-[20px]" />
            Sort by
          </Button>
        </div>
      </div>
      <div className="p-1 -mx-1 xl:overflow-hidden overflow-x-auto">
        <Table className="rounded-xl xl:overflow-hidden">
          <ShipmentsTableHeader />
          <ShipmentsListSkeleton shipmentList={shipmentList} />
        </Table>
      </div>
    </>
  );
};
const ShipmentsListSkeleton = ({ shipmentList }) => {
  return (
    <>
      {shipmentList.map((row, index) => {
        return (
          <Table.Row
            key={index}
            className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[101px_110px_180px_180px_105px_80px_101px_min-content]"
          >
            <Table.Cell className="w-full min-w-[101px] flex items-center justify-start px-2">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
              <div className="w-20 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[175px] flex justify-center flex-col px-2">
              <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md mb-1"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[175px] flex justify-center flex-col px-2">
              <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md mb-1"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[78px] flex justify-center flex-col px-2">
              <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[80px] flex justify-center flex-col px-2">
              <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-2">
              <div className="w-20 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell
              className="
              w-full min-w-[100px] justify-center flex gap-1 px-0"
            >
              <div className="w-12 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              <div className="w-12 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
          </Table.Row>
        );
      })}
    </>
  );
};
