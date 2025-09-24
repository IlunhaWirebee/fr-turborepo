import { AllUsersPaginationResponse } from '@/@types/admin-portal/Users';
import { Auth0_UserProfileType } from '@/@types/main';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { TooltipRowProvider } from '@/components/Dashboard/TooltipRowProvider';
import { SearchWithQuery } from '@/components/SearchWithQuery';
import { PaginationUncontrolled } from '@/components/Shared/PaginationUncontrolled';
import { TableSkeleton } from '@/components/Shared/Skeleton';
import { Table } from '@/components/Shared/Table';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { GetConfirmEmailLink } from '@/features/AdminPortal/UsersFeature/GetConfirmEmailLink';
import { PaymentTerms } from '@/features/AdminPortal/UsersFeature/PaymentTerms';
import { fetcher } from '@/lib/fetcher';
import { buildQueryParams } from '@/lib/utils';
import { User } from '@/server/db/schema';
import { format } from 'date-fns';
import { useRouter } from 'next/router';
import { Fragment } from 'react';
import useSWR from 'swr';

export const UsersFeature = () => {
  return (
    <>
      <AdminPortalUsers />
    </>
  );
};

const AdminPortalUsers = () => {
  return (
    <div className="flex-1 overflow-hidden">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <>
              <HeadingH1 className="sm:text-3xl text-left">Customers</HeadingH1>
              <Paragraph>All customers list.</Paragraph>
            </>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>
      <AllUsers />
    </div>
  );
};

const AllUsers = () => {
  const router = useRouter();
  const { search, page, perPage, lastPage } = router.query;

  const { isLoading, data, mutate } = useSWR<AllUsersPaginationResponse>(
    `/api/v2/admin/get/getAllUsers?${buildQueryParams({
      page,
      perPage,
      search,
    })}`,
    fetcher,
    {},
  );

  return (
    <>
      <div
        className="flex items-start sm:items-center justify-end flex-col sm:flex-row gap-4"
        id="all-users-table"
      ></div>
      <div className="flex mt-6 justify-end">
        <SearchWithQuery
          search={(search as string) || ''}
          pathname="/admin-portal/customers"
          searchParams={{ lastPage, page, perPage, search }}
          placeholder="Search by email, company id"
        />
      </div>
      {isLoading && <TableSkeleton list={Array.from(Array(10).keys())} />}
      {!isLoading && data && (
        <UsersTable
          internalUsers={data.internalUsers}
          users={data.users}
          search={data.search}
          perPage={data.limit}
          lastPage={data.lastPage}
          page={page}
          mutate={mutate}
        />
      )}
    </>
  );
};

const UsersTable = ({
  users,
  internalUsers,
  search,
  page,
  perPage,
  lastPage,
  mutate,
}: {
  users: Auth0_UserProfileType[];
  internalUsers: User[]; // Replace with the correct type for internalUsers
  search: string;
  page?: string | string[];
  perPage?: number;
  lastPage?: number;
  mutate: () => void;
}) => {
  const EMAIL_MAX_CHARS = 20;
  const FULL_NAME_MAX_CHARS = 16;
  const COMPANY_NAME_MAX_CHARS = 14;
  return (
    <>
      <div className="p-1 -mx-1 overflow-x-auto">
        <Table className="rounded-xl">
          <Table.HeaderGroup className="rounded-t-[13px] grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr]">
            <Table.HeaderCellSimple className="w-full min-w-[200px] text-gray-600 px-2 flex justify-start">
              <div className="flex flex-wrap gap-0.5">Email</div>
            </Table.HeaderCellSimple>

            <Table.HeaderCellSimple className="w-full min-w-[160px] text-gray-600 px-2">
              User name
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[150px] text-gray-600 px-2">
              Company name
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[90px] text-gray-600 px-2">
              Company ID
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[130px] text-gray-600 px-2">
              Mobile
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[60px] text-gray-600 px-2">
              Verified
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[120px] text-gray-600 px-4">
              Payment terms
            </Table.HeaderCellSimple>
            <Table.HeaderCellSimple className="w-full min-w-[170px] text-gray-600 px-2">
              Created at
            </Table.HeaderCellSimple>
          </Table.HeaderGroup>
          {users.map((user: Auth0_UserProfileType) => {
            const internalUser = internalUsers.find(
              (internalUser) => internalUser.email === user.email,
            );

            return (
              <Fragment key={user.user_id}>
                <Table.Row
                  key={user.user_id}
                  className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_1fr_1fr]"
                >
                  <Table.Cell className="w-full min-w-[200px] flex justify-center flex-col px-2">
                    <TooltipRowProvider string={user.email} maxLength={EMAIL_MAX_CHARS} />
                  </Table.Cell>

                  <Table.Cell className="w-full min-w-[160px] flex justify-center flex-col px-2">
                    <TooltipRowProvider
                      string={`${user.user_metadata.firstName} ${user.user_metadata.lastName}`}
                      maxLength={FULL_NAME_MAX_CHARS}
                    />
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[150px] flex justify-center flex-col px-2">
                    <TooltipRowProvider
                      string={user.user_metadata.companyName}
                      maxLength={COMPANY_NAME_MAX_CHARS}
                    />
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[90px] flex justify-center flex-col px-2">
                    <div className="text-sm text-gray-900 font-medium">
                      {user.user_metadata.customerId}
                    </div>
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[130px] flex justify-center flex-col px-2">
                    <div className="text-sm text-gray-900 font-medium">
                      {user.user_metadata.mobileNumber}
                    </div>
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[60px] flex justify-center gap-2 px-2">
                    <div className="text-sm text-gray-900 font-medium">
                      {user.email_verified ? 'Yes' : 'No'}
                    </div>
                    {!user.email_verified ? <GetConfirmEmailLink user={user} /> : null}
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[120px] flex justify-center flex-col px-2">
                    <PaymentTerms
                      paymentTerms={internalUser?.paymentTerms}
                      mutate={mutate}
                      taiCustomerId={internalUser?.customerId}
                    />
                  </Table.Cell>
                  <Table.Cell className="w-full min-w-[170px] flex justify-center flex-col px-2">
                    <div>
                      <div className="text-sm text-gray-900 font-medium">
                        <div>{format(new Date(user.created_at), 'MMM d, yyyy, h:mm a')}</div>
                      </div>
                    </div>
                  </Table.Cell>
                </Table.Row>
              </Fragment>
            );
          })}
          <PaginationUncontrolled
            lastPage={lastPage}
            page={page ? Number(page) : 1}
            perPage={perPage}
            pathname="/admin-portal/customers"
            searchParams={{ lastPage, page, perPage, search }}
          />
        </Table>
      </div>
    </>
  );
};
