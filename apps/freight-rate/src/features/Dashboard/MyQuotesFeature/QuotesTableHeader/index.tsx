import { Table } from '@/components/Shared/Table';

export const QuotesTableHeader = () => {
  return (
    <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[95px_100px_1fr_1fr_1fr_1fr_1fr_60px_50px]">
      <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-3 flex justify-start">
        <div className="flex flex-wrap gap-0.5">Type</div>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[100px] text-gray-600 px-1">
        Ship date
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full  min-w-[175px] text-gray-600 px-1 ">
        <span className="whitespace-normal block"> Pickup Location </span>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full  min-w-[175px] text-gray-600 px-1 ">
        <span className="whitespace-normal block">Drop-off Location</span>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[78px] text-gray-600 px-2">
        Items info
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[80px] text-gray-600 px-1">
        Carrier
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[101px] text-gray-600 px-2">
        Estimated Cost
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[60px] text-gray-600 px-2">
        Actions
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[50px] text-gray-600 px-2">
        {' '}
      </Table.HeaderCellSimple>
    </Table.HeaderGroup>
  );
};
