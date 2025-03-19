import { useAddAddressBook } from '@/hooks/useAddressBook';
import { AddressBookModal } from '../AddressBookModal';

export const AddAddressModal = ({ setAddModalState, addModalState }) => {
  const { isLoading, createAddressBook } = useAddAddressBook();

  const onSubmit = async (values) => {
    await createAddressBook(values, setAddModalState);
  };
  return (
    <AddressBookModal
      onSubmit={onSubmit}
      isLoading={isLoading}
      addModalState={addModalState}
      setAddModalState={setAddModalState}
      initialValues={{
        companyName: '',
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        address1: '',
        address2: '',
        city: '',
        state: '',
        zipCode: '',
      }}
    />
  );
};
