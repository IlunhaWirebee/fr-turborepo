import { Edit_01 } from '@/components/Shared/Icons/Edit_01';
import { Button } from '@/components/Shared/Button';
import { ItemCatalogForm } from '@/@types/TAI';
import {
  inLbFormWeightUnitsValue,
  packagingListForCmKg,
  packagingListForInLb,
} from '@/components/LineItems/Constants';
import { unitsState } from '@/states/company';
import { useRecoilValue } from 'recoil';
import { getPackagingName } from '@/lib/helpers';
import { Table } from '@/components/Shared/Table';
import { Trash } from '@/components/Shared/Icons';
export const ItemsList = ({
  itemCatalogList,
  openChangeModal,
  openDeleteModal,
  setInitialValues,
}: {
  itemCatalogList: ItemCatalogForm[];
  openChangeModal: (state: boolean) => void;
  openDeleteModal: (state: boolean) => void;
  setInitialValues: (row: ItemCatalogForm) => void;
}) => {
  const { defaultUnits } = useRecoilValue(unitsState);
  const maxDescriptionLength = 38;

  const getPalletPackagingName = (length: number, width: number) => {
    const packaging = '120';

    if (defaultUnits === inLbFormWeightUnitsValue) {
      switch (`${length}"x${width}"`) {
        case '40"x48"':
          return packagingListForInLb.find((item) => item.value === '120-1')?.label;
        case '48"x48"':
          return packagingListForInLb.find((item) => item.value === '120-2')?.label;
        case '60"x48"':
          return packagingListForInLb.find((item) => item.value === '120-3')?.label;
        default:
          return packagingListForInLb.find((item) => item.value === packaging)?.label;
      }
    } else {
      switch (`${length}x${width}`) {
        case '102x122':
          return packagingListForCmKg.find((item) => item.value === '120-1')?.label;
        case '122x122':
          return packagingListForCmKg.find((item) => item.value === '120-2')?.label;
        case '153x122':
          return packagingListForCmKg.find((item) => item.value === '120-3')?.label;
        default:
          return packagingListForInLb.find((item) => item.value === packaging)?.label;
      }
    }
  };

  return (
    <>
      {itemCatalogList.map((row, index) => {
        const packagingName =
          row.packaging === '120'
            ? getPalletPackagingName(row['length'], row['width'])
            : getPackagingName(row.packaging, defaultUnits);

        return (
          <Table.Row
            key={index}
            className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[48px_1fr_1fr_57px_66px_60px_82px_68px_116px]"
          >
            <Table.Cell className="w-full min-w-[48px] flex items-center justify-center px-2">
              <div className="text-sm text-gray-900 font-medium">{index + 1}</div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[188px] flex justify-center flex-col px-2">
              <div className="text-sm text-gray-900 font-medium">
                {row.itemDescription.length > maxDescriptionLength
                  ? `${row.itemDescription.slice(0, maxDescriptionLength)}...`
                  : row.itemDescription}
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[202px] flex justify-center flex-col px-2">
              <div className="flex items-center">
                <div>
                  <div className="text-sm text-gray-900 font-medium">{packagingName}</div>
                  <div className="text-sm text-gray-600">
                    {defaultUnits === inLbFormWeightUnitsValue
                      ? `(${row['length']}”x ${row['width']}”x ${row['height']}”)`
                      : `(${row['length']}x ${row['width']}x ${row['height']}) cm`}
                  </div>
                </div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[57px] flex justify-center flex-col px-2">
              <div className="flex items-center">
                <div className="text-sm text-gray-900 font-medium">{row.weight}</div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[66px] flex justify-center flex-col px-2">
              <div className="flex items-center">
                <div className="text-sm text-gray-900 font-medium">{row.quantity}</div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[60px] flex justify-center flex-col px-2">
              <div className="flex items-center">
                <div className="text-sm text-gray-900 font-medium">
                  {row.freightClass === '0' ? 'No' : row.freightClass}
                </div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[82px] flex justify-center flex-col px-2">
              <div className="flex items-center">
                <div>
                  <div className="text-sm text-gray-900 font-medium">
                    {row.hazardousMaterials ? 'Yes' : 'No'}
                  </div>
                  {row.hazardousMaterials && row.UNNumber && (
                    <div className="text-sm text-gray-600">UN: {row.UNNumber} </div>
                  )}
                </div>
              </div>
            </Table.Cell>

            <Table.Cell className="w-full min-w-[68px] flex justify-center flex-col px-4">
              <div className="flex items-center">
                <div className="text-sm text-gray-900 font-medium">
                  {row.nmfc ? <>{row.nmfc}</> : 'N/A'}
                </div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-[116px] min-w-[116px] flex justify-center items-center gap-1  px-2">
              <>
                <Button
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none"
                  variant="secondary"
                  onClick={() => {
                    setInitialValues(row);
                    openDeleteModal(true);
                  }}
                >
                  <Trash className="w-5 h-5 text-gray-600" />
                </Button>

                <Button
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none"
                  variant="secondary"
                  onClick={() => {
                    setInitialValues(row);
                    openChangeModal(true);
                  }}
                >
                  <Edit_01 className="w-5 h-5 text-gray-600" />
                </Button>
              </>
            </Table.Cell>
          </Table.Row>
        );
      })}
    </>
  );
};
