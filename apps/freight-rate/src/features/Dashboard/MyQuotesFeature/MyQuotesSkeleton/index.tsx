import { FilterLines } from '@/components/Shared/Icons';
import { QuotesTableHeader } from '../QuotesTableHeader';
import { Button } from '@/components/Shared/Button';
import { Table } from '@/components/Shared/Table';

export const MyQuotesSkeleton = ({ quotesList }) => {
  return (
    <>
      <div className="flex items-center justify-end">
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
          <QuotesTableHeader />
          <QuotesListSkeleton quotesList={quotesList} />
        </Table>
      </div>
    </>
  );
};
export const QuotesListSkeleton = ({ quotesList }) => {
  return (
    <>
      {quotesList.map((row, index) => {
        return (
          <Table.Row
            key={index}
            className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[95px_100px_1fr_1fr_1fr_1fr_1fr_60px_50px]"
          >
            <Table.Cell className="w-full min-w-[90px] flex items-center justify-start px-2">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-2">
              <div className="w-20 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[170px] flex justify-center flex-col px-2">
              <div>
                <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[170px] flex justify-center flex-col px-2">
              <div>
                <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[78px] flex justify-center flex-col px-2">
              <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[80px] flex justify-center flex-col px-2">
              <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-2">
              <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell
              className="
              w-full min-w-[60px] flex justify-center flex-col px-0"
            >
              <div className="w-12 h-5 bg-gray-200 animate-pulse rounded-md"></div>
            </Table.Cell>
            <Table.Cell className="w-[50px] min-w-[50px] flex justify-center items-center px-2">
              <>
                <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-md"></div>
              </>
            </Table.Cell>
          </Table.Row>
        );
      })}
    </>
  );
};
