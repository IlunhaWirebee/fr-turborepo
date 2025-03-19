import { DeleteModal } from '@/components/Shared/DeleteModal';
import { useDeleteItemCatalog } from '@/hooks/useItemCatalog';

export const DeleteItemCatalog = ({ modalState, setModalState, initialValues }) => {
  const { isLoading, deleteItemCatalog } = useDeleteItemCatalog();

  const onSubmit = async () => {
    if (!initialValues?.id) {
      return;
    }
    await deleteItemCatalog({ id: initialValues.id }, setModalState);
  };

  return (
    <>
      <DeleteModal
        modalState={modalState}
        setModalState={setModalState}
        isLoading={isLoading}
        handleSubmit={onSubmit}
      />
    </>
  );
};
