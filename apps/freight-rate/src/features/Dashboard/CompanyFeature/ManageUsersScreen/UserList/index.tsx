import { UserStatus } from '@/components/Shared/UserStatus';
import { Edit_01 } from '@/components/Shared/Icons/Edit_01';
import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';
import { Auth0_UserProfileType } from '@/@types/main';
import { UserRole } from '../UserRole';
import { Button } from '@/components/Shared/Button';
import { Table } from '@/components/Shared/Table';
import { Trash } from '@/components/Shared/Icons';

export const UsersList = ({
  usersList,
  openChangeUserModal,
  openDeleteUserModal,
}: {
  usersList: Auth0_UserProfileType[];
  openChangeUserModal: (row) => void;
  openDeleteUserModal: (row) => void;
}) => {
  const { user } = useRecoilValue(userState);

  const isAdminUser = user?.isAdminUser === 'true';

  const auth0UserId = user?.sub;

  return (
    <>
      {usersList &&
        usersList.map((row, index) => {
          const { firstName, lastName } = row?.user_metadata;
          const userStatus = row.email_verified ? 'active' : 'pending';
          const roleLabel = row.user_metadata.isAdminUser === 'true' ? 'Admin' : 'User';
          return (
            <Table.Row
              key={index}
              className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[1fr_156px_156px_116px]"
            >
              <Table.Cell className="w-full min-w-[300px] flex items-center">
                <div className="flex items-center">
                  <div>
                    <div className="text-sm text-gray-900 font-medium">
                      {firstName} {lastName}
                    </div>
                    <div className="text-sm text-gray-600">{row.email}</div>
                  </div>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[152px] flex justify-center flex-col">
                <div>
                  <UserStatus variant={userStatus}>{userStatus}</UserStatus>
                </div>
              </Table.Cell>
              <Table.Cell className="w-full min-w-[142px] flex justify-center flex-col hover:bg-gray-50">
                <UserRole
                  row={row}
                  auth0UserId={auth0UserId}
                  isAdminUser={isAdminUser}
                  roleLabel={roleLabel}
                />
              </Table.Cell>
              <Table.Cell className="w-[116px] min-w-[116px] flex justify-center items-center gap-1">
                {isAdminUser && row.user_id !== auth0UserId && (
                  <>
                    <Button
                      className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none"
                      variant="secondary"
                      onClick={() => {
                        const selectedUser = {
                          firstName: row.user_metadata.firstName,
                          lastName: row.user_metadata.lastName,
                          email: row.email,
                          role: row.user_metadata.isAdminUser === 'true' ? 'admin' : 'user',
                          auth0UserId: row.user_id,
                          staffId: row.user_metadata.staffId,
                        };
                        openDeleteUserModal(selectedUser);
                      }}
                    >
                      {' '}
                      <Trash className="w-5 h-5 text-gray-600" />
                    </Button>

                    <Button
                      className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none"
                      variant="secondary"
                      onClick={() => {
                        const selectedUser = {
                          firstName: row.user_metadata.firstName,
                          lastName: row.user_metadata.lastName,
                          email: row.email,
                          role: row.user_metadata.isAdminUser === 'true' ? 'admin' : 'user',
                          auth0UserId: row.user_id,
                          staffId: row.user_metadata.staffId,
                        };
                        openChangeUserModal(selectedUser);
                      }}
                    >
                      <Edit_01 className="w-5 h-5 text-gray-600" />
                    </Button>
                  </>
                )}
              </Table.Cell>
            </Table.Row>
          );
        })}
    </>
  );
};
