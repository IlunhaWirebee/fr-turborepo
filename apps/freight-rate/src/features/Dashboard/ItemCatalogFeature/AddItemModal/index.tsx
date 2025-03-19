import { useAddItemCatalog } from '@/hooks/useItemCatalog';
import { ItemCatalogModal } from '../ItemCatalogModal';
import { useRecoilValue } from 'recoil';
import { unitsState } from '@/states/company';

export const AddItemModal = ({ setAddModalState, addModalState }) => {
  const { isLoading, createItemCatalog } = useAddItemCatalog();
  const { defaultUnits } = useRecoilValue(unitsState);
  const onSubmit = async (values) => {
    await createItemCatalog(values, setAddModalState);
  };
  return (
    <ItemCatalogModal
      onSubmit={onSubmit}
      isLoading={isLoading}
      addModalState={addModalState}
      setAddModalState={setAddModalState}
      initialValues={{
        units: defaultUnits,
        itemDescription: '',
        nmfc: '',
        weight: '',
        quantity: '',
        packaging: undefined,
        length: '',
        width: '',
        height: '',
        freightClass: undefined,
        hazardousMaterials: false,
        UNNumber: '',
        packingGroup: undefined,
      }}
    />
  );
};
