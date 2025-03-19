import { inLbFormWeightUnitsValue } from '@/components/LineItems/Constants';
import { getPackagingName } from '@/lib/helpers';

export const ItemsInfo = ({
  itemsInfo,
  units,
}: {
  itemsInfo: Array<{
    packaging: string;
    quantity: number;
    weight: number;
  }>;
  units?: string;
}) => {
  function getItemsPackaging(itemsInfo, units = 'in/lb') {
    const isPackagingTheSameForAllItems = itemsInfo.every(
      (item) => item.packaging === itemsInfo[0].packaging,
    );
    if (isPackagingTheSameForAllItems && itemsInfo[0].packaging === '120') {
      return 'Pallet';
    }
    if (isPackagingTheSameForAllItems) {
      return getPackagingName(itemsInfo[0].packaging, units);
    }
    return 'Packaging';
  }

  const packagingName = getItemsPackaging(itemsInfo, units);
  const totalWeight = itemsInfo.reduce((acc, item) => acc + item.weight * item.quantity, 0);
  const totalQuantity = itemsInfo.reduce((acc, item) => acc + item.quantity, 0);
  const unitsValue = units === inLbFormWeightUnitsValue ? 'lb' : 'kg';

  return (
    <div>
      <div className="text-sm text-gray-900 font-medium whitespace-nowrap">
        {totalQuantity} x {packagingName}
      </div>
      <div className="text-sm text-gray-600 font-normal">
        {new Intl.NumberFormat('en-US').format(totalWeight)} {unitsValue}
      </div>
    </div>
  );
};
