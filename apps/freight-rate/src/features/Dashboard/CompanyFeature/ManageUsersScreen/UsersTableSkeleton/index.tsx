import { Table } from '@/components/Shared/Table';
import { cn } from '@/lib/utils';

export const UsersTableSkeleton = ({ rows }) => {
  return (
    <>
      {rows.map((_, index) => (
        <Table.Row
          key={index}
          className={cn(
            'last:border-0 odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[1fr_156px_156px_116px]',
          )}
        >
          <Table.Cell className="w-full min-w-[300px]">
            <div className="w-[40px] h-[20px] bg-gray-100 animate-pulse rounded-full"></div>
          </Table.Cell>
          <Table.Cell className="w-full min-w-[152px]">
            <div className="w-[60px] h-[20px] rounded-md bg-gray-100 animate-pulse"></div>
          </Table.Cell>
          <Table.Cell className="w-full min-w-[142px] capitalize flex justify-start">
            <div className="w-[80px] h-[20px] bg-gray-100 animate-pulse rounded-md"></div>
          </Table.Cell>
          <Table.Cell className="w-[116px] min-w-[116px]">
            <div className="w-[60px] h-[20px] bg-gray-100 animate-pulse rounded-md"></div>
          </Table.Cell>
        </Table.Row>
      ))}
    </>
  );
};
