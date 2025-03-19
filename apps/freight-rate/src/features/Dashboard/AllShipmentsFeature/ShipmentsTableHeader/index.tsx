import { Table } from '@/components/Shared/Table';

export const ShipmentsTableHeader = () => {
  return (
    <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[101px_110px_180px_180px_105px_80px_101px_min-content]">
      <Table.HeaderCellSimple className="w-full min-w-[101px] text-gray-600 px-3 flex justify-start">
        <span className="whitespace-normal min-w-[110px] block">ID / Type</span>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[110px] text-gray-600 px-2">
        Delivery date
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full  min-w-[180px] text-gray-600 px-2 ">
        <span className="whitespace-normal block"> Pickup Location </span>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full  min-w-[180px] text-gray-600 px-2 ">
        <span className="whitespace-normal block">Drop-off Location</span>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[105px] text-gray-600 px-2">
        Items info
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[80px] text-gray-600 px-2">
        Carrier
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[101px] text-gray-600 px-2">
        Freight cost
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[120px] text-gray-600 px-2">
        Status
      </Table.HeaderCellSimple>
    </Table.HeaderGroup>
  );
};
