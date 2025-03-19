import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { AddressBookFeature } from '@/features/Dashboard/AddressBookFeature';

function AddressBook() {
  return (
    <DashboardMainSlot>
      <AddressBookFeature />
    </DashboardMainSlot>
  );
}

export default AddressBook;
