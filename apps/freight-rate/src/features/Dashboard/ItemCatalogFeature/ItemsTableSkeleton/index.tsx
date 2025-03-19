import { Table } from '@/components/Shared/Table';
import { ItemTableHeader } from '../ItemTableHeader';

export const ItemsTableSkeleton = ({ items }) => {
  return (
    <>
      <Table className="rounded-xl">
        <ItemTableHeader />
        {items.map((_, index) => {
          return (
            <Table.Row
              key={index}
              className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[48px_1fr_1fr_57px_66px_60px_82px_68px_116px]"
            >
              <Table.Cell className="w-full min-w-[48px] flex items-center justify-center px-2">
                <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse w-4 h-4 rounded-md"></div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[188px] flex justify-center flex-col px-2">
                <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse  w-24 h-4 rounded-md">
                  {' '}
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[202px] flex justify-center flex-col px-2">
                <div className="flex items-center">
                  <div>
                    <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse w-24 h-4  rounded-md"></div>
                    <div className="text-sm text-gray-600"></div>
                  </div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[57px] flex justify-center flex-col px-2">
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse  w-10 h-4  rounded-md"></div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[66px] flex justify-center flex-col px-2">
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse  w-10 h-4 rounded-md"></div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[60px] flex justify-center flex-col px-2">
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse  w-10 h-4 rounded-md"></div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[82px] flex justify-center flex-col px-2">
                <div className="flex items-center">
                  <div>
                    <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse  w-14 h-4 rounded-md"></div>
                  </div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[68px] flex justify-center flex-col px-2">
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 font-medium bg-gray-200 animate-pulse w-12 h-4 rounded-md"></div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-[116px] min-w-[116px] flex justify-center items-center gap-1  px-2">
                <div className="bg-gray-200 animate-pulse rounded-md w-24 h-4"></div>
              </Table.Cell>
            </Table.Row>
          );
        })}
      </Table>
    </>
  );
};
