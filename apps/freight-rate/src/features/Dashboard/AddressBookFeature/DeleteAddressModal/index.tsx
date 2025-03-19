import { useDeleteAddressBook } from '@/hooks/useAddressBook';
import { DeleteModal } from '@/components/Shared/DeleteModal';

export const DeleteAddressModal = ({ setDeleteModalState, deleteModalState, initialValues }) => {
  const { isLoading, deleteAddressBook } = useDeleteAddressBook();

  const onSubmit = async () => {
    await deleteAddressBook({ id: initialValues.id }, setDeleteModalState);
  };
  return (
    <DeleteModal
      modalState={deleteModalState}
      setModalState={setDeleteModalState}
      isLoading={isLoading}
      handleSubmit={onSubmit}
    />
  );
};
