import { Table } from '@/components/Shared/Table';
import { InvoicesTableHeader } from '../InvoicesTableHeader';

export const InvoicesTableSkeleton = ({ items }) => {
  return (
    <div className="p-1 -mx-1 xl:overflow-hidden overflow-x-auto">
      <Table className="rounded-xl xl:overflow-hidden">
        <InvoicesTableHeader />
        <div className="w-full">
          <div className="grid gap-5">
            {items.map((_, index) => {
              return (
                <Table.Row
                  key={index}
                  className="odd:bg-gray-50 last:rounded-b-[13px] grid  grid-cols-[150px_1fr_1fr_150px_150px_72px]"
                >
                  <Table.Cell className="w-full min-w-[101px] flex items-center justify-start px-4">
                    <div className="w-20 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[160px] flex justify-center flex-col px-4">
                    <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[125px] flex justify-center flex-col px-4">
                    <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[120px] flex justify-center flex-col px-4">
                    <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-4">
                    <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </Table.Cell>
                  <Table.Cell className="w-[72px] min-w-[72px] flex justify-center items-center gap-1  px-4">
                    <>
                      <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-md"></div>
                    </>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </div>
        </div>
      </Table>
    </div>
  );
};
