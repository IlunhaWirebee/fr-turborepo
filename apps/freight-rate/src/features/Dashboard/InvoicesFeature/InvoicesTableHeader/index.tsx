import { Table } from '@/components/Shared/Table';

export const InvoicesTableHeader = () => {
  return (
    <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[150px_1fr_1fr_150px_150px_72px]">
      <Table.HeaderCellSimple className="w-full min-w-[123px] text-gray-600 px-3 flex justify-start">
        Shipment ID
      </Table.HeaderCellSimple>

      <Table.HeaderCellSimple className="w-full min-w-[160px] text-gray-600 px-4">
        Invoice number
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full  min-w-[125px] text-gray-600 px-4 ">
        Payment
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[120px] text-gray-600 px-2">
        Date
      </Table.HeaderCellSimple>
      <Table.HeaderCellSimple className="w-full min-w-[101px] text-gray-600 px-4">
        Amount
      </Table.HeaderCellSimple>

      <Table.HeaderCellSimple className="w-full min-w-[72px] text-gray-600 px-2">
        {' '}
      </Table.HeaderCellSimple>
    </Table.HeaderGroup>
  );
};
