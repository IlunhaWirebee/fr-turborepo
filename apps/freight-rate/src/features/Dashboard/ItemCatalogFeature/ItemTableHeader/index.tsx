import { Table } from '@/components/Shared/Table';

export const ItemTableHeader = () => {
  return (
    <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[48px_1fr_1fr_57px_66px_60px_82px_68px_116px]">
      <Table.HeaderCellSimple className="w-full min-w-[48px] text-gray-600 px-2 flex justify-center">
        №
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[188px] text-gray-600 px-2">
        Description
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full  min-w-[202px] text-gray-600 px-2 ">
        <div className="flex flex-wrap gap-1">
          <span className="whitespace-normal block"> Packaging </span>
          <span className="whitespace-normal min-w-[125px] block">/ Dimension (LxWxH)</span>
        </div>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[57px] text-gray-600 px-2">
        Weight
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[66px] text-gray-600 px-2">
        Quantity
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[60px] text-gray-600 px-2">
        <span className="whitespace-normal"> Freight class</span>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[82px] text-gray-600 px-2">
        <span className="whitespace-normal"> Hazardous materials</span>
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[68px] text-gray-600 px-4">
        NMFC
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[116px] text-gray-600 px-2">
        {''}
      </Table.HeaderCellSimple>
    </Table.HeaderGroup>
  );
};
