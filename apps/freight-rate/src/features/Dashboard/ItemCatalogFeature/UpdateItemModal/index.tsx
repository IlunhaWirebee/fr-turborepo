import { useUpdateItemCatalog } from '@/hooks/useItemCatalog';
import { ItemCatalogModal } from '../ItemCatalogModal';
import { unitsState } from '@/states/company';
import { useRecoilValue } from 'recoil';

export const UpdateItemModal = ({ setModalState, modalState, initialValues }) => {
  const { isLoading, updateItemCatalog } = useUpdateItemCatalog();
  const { defaultUnits } = useRecoilValue(unitsState);
  const onSubmit = async (values) => {
    await updateItemCatalog(values, setModalState);
  };
  return (
    <ItemCatalogModal
      onSubmit={onSubmit}
      isLoading={isLoading}
      addModalState={modalState}
      setAddModalState={setModalState}
      initialValues={{
        ...initialValues,
        units: defaultUnits,
        packingGroup: initialValues.packingGroup === null ? undefined : initialValues.packingGroup,
      }}
    />
  );
};
