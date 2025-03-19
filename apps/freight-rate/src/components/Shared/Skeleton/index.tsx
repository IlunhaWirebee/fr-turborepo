import { Table } from '@/components/Shared/Table';

export const TableSkeleton = ({ list }) => {
  return (
    <>
      <div className="p-1 -mx-1 overflow-x-auto">
        <Table className="rounded-xl">
          <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr]">
            <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600">
              <div>
                <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
              </div>
            </Table.HeaderCellSimple>
          </Table.HeaderGroup>

          {list.map((row, index) => {
            return (
              <Table.Row
                key={index}
                className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr]"
              >
                <Table.Cell className="w-full min-w-[100px] flex items-center justify-start">
                  <div>
                    <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </Table.Cell>
                <Table.Cell className="w-full min-w-[100px] flex items-center justify-start">
                  <div>
                    <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </Table.Cell>
                <Table.Cell className="w-full min-w-[100px] flex items-center justify-start">
                  <div>
                    <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </Table.Cell>
                <Table.Cell className="w-full min-w-[100px] flex items-center justify-start">
                  <div>
                    <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </Table.Cell>
                <Table.Cell className="w-full min-w-[100px] flex items-center justify-start">
                  <div>
                    <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </Table.Cell>
                <Table.Cell className="w-full min-w-[100px] flex items-center justify-start">
                  <div>
                    <div className="w-16 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table>
      </div>
    </>
  );
};

export const SearchSkeleton = () => {
  return (
    <div className="flex mt-6 justify-end mb-4">
      <div className="w-[300px]">
        <div className="w-full h-10 bg-gray-200 animate-pulse rounded-md"></div>
      </div>
    </div>
  );
};
