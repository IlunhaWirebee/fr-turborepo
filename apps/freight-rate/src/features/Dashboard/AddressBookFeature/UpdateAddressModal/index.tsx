import { useUpdateAddressBook } from '@/hooks/useAddressBook';
import { AddressBookModal } from '../AddressBookModal';

export const UpdateAddressModal = ({ setUpdateModalState, updateModalState, initialValues }) => {
  const { isLoading, updateAddressBook } = useUpdateAddressBook();

  const onSubmit = async (values) => {
    await updateAddressBook(values, setUpdateModalState);
  };
  return (
    <AddressBookModal
      onSubmit={onSubmit}
      isLoading={isLoading}
      addModalState={updateModalState}
      setAddModalState={setUpdateModalState}
      initialValues={initialValues}
    />
  );
};
