import { Table } from '@/components/Shared/Table';
import { useSetRecoilState } from 'recoil';
import { alertState } from '@/states';
import { useState } from 'react';
import { useGetUsersList, useUpdateUser } from '@/hooks/useManageUsers';
import { ApiService } from '@/lib/services';
import { DeleteUserModal } from './DeleteUserModal';
import { ManageUserModalProps } from '@/@types/dashboard';
import { UserModal } from './UserModal';
import { UsersTableSkeleton } from './UsersTableSkeleton';
import { UsersList } from './UserList';
import { mutate, useSWRConfig } from 'swr';
export const ManageUsersScreen = ({ addModalState, setAddModalState }) => {
  const { isLoading, usersList } = useGetUsersList();
  const [selectedUser, setSelectedUser] = useState(null);
  const [updateModalState, setUpdateModalState] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState(false);
  const openChangeUserModal = (userDetail) => {
    setSelectedUser(userDetail);
    setUpdateModalState(true);
  };
  const openDeleteUserModal = (userDetail) => {
    setSelectedUser(userDetail);
    setDeleteModalState(true);
  };

  return (
    <>
      <div className="pb-12"></div>
      <div className="p-1 -mx-1 overflow-x-auto">
        <Table className="rounded-xl">
          <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[1fr_156px_156px_116px]">
            <Table.HeaderCellSimple className="w-full min-w-[300px] text-gray-600">
              Name
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[152px] text-gray-600">
              Status
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full  min-w-[142px] text-gray-600">
              Role
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[116px] text-gray-600">
              {''}
            </Table.HeaderCellSimple>
          </Table.HeaderGroup>
          {isLoading && <UsersTableSkeleton rows={usersList?.length ? usersList : [1, 2, 3]} />}
          {!isLoading && usersList && (
            <UsersList
              usersList={usersList}
              openChangeUserModal={openChangeUserModal}
              openDeleteUserModal={openDeleteUserModal}
            />
          )}
        </Table>
      </div>

      <AddUserModal modalState={addModalState} setModalState={setAddModalState} />
      <UpdateUserModal
        modalState={updateModalState}
        setModalState={setUpdateModalState}
        userData={selectedUser}
      />
      <DeleteUserModal
        modalState={deleteModalState}
        setModalState={setDeleteModalState}
        userData={selectedUser}
      />
    </>
  );
};

const AddUserModal = ({ modalState, setModalState }: ManageUserModalProps) => {
  const userData = { firstName: '', lastName: '', email: '', role: 'user' };
  const [isLoading, setLoading] = useState(false);
  const setAlertState = useSetRecoilState(alertState);
  const { cache } = useSWRConfig();

  async function handleSubmit(values, { setFieldError }) {
    setLoading(true);
    try {
      const emailResponse = await ApiService.post('/api/v2/post/validateTaiStaffEmail', {
        email: values.email,
      });
      if (!emailResponse?.success) {
        setFieldError('email', 'Invalid email address.');
        setLoading(false);
        return;
      }
      const createdUserResponse = await ApiService.post(`/api/v2/post/createUser`, values);
      if (!createdUserResponse?.success && createdUserResponse.errorCode === 'auth0_idp_error') {
        setFieldError('email', 'Invalid email address.');
        setLoading(false);
        return;
      }

      cache.delete('/api/v2/get/getUsers');
      mutate('/api/v2/get/getUsers');

      setAlertState({ show: true, text: 'You successfully added user.' });
      setModalState(false);
      setLoading(false);
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: 'An error occurred.' });
      setLoading(false);
    }
  }
  return (
    <UserModal
      modalState={modalState}
      setModalState={setModalState}
      isLoading={isLoading}
      userData={userData}
      handleSubmit={handleSubmit}
    />
  );
};
const UpdateUserModal = ({ ...props }: ManageUserModalProps) => {
  const { isLoading, updateUser } = useUpdateUser();
  const handleSubmit = async (values) => {
    await updateUser(values);
    props.setModalState(false);
  };

  return <UserModal {...props} isLoading={isLoading} handleSubmit={handleSubmit} isUpdate />;
};
