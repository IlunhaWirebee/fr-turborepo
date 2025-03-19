import { generalConstants } from '@/constants/general';
import { scrollToSection } from '@/lib/helpers';
import { ManageUserModalProps } from '@/@types/dashboard';
import { useDeleteUser } from '@/hooks/useManageUsers';
import { DeleteModal } from '@/components/Shared/DeleteModal';

export const DeleteUserModal = ({ modalState, setModalState, userData }: ManageUserModalProps) => {
  const { isLoading, deleteUser } = useDeleteUser();

  const onSubmit = async () => {
    if (!userData) {
      return;
    }
    const body = {
      auth0UserId: userData.auth0UserId as string,
      staffId: userData.staffId as string,
      firstName: userData.firstName,
      lastName: userData.lastName,
    };
    await deleteUser(body);
    setModalState(false);
    scrollToSection(generalConstants.dashboardSlotSectionId);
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
