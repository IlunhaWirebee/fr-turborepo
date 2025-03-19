import { useUpdateUserRole } from '@/hooks/useManageUsers';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/Shared/DropdownMenu';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export const UserRole = ({ row, auth0UserId, isAdminUser, roleLabel }) => {
  const { isUserRoleLoading, updateUserRole } = useUpdateUserRole();

  return (
    <>
      {row.user_id === auth0UserId || !isAdminUser ? (
        <div className="text-left text-sm text-gray-900 font-medium"> {roleLabel}</div>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            asChild
            className={cn(
              '[&>svg]:data-[state=open]:rotate-180',
              isUserRoleLoading && 'cursor-progress',
            )}
            disabled={isUserRoleLoading}
          >
            <button className="text-left text-sm text-gray-900 font-medium flex gap-1 items-center appearance-none outline-none">
              <span>{roleLabel}</span>
              <ChevronDown className="w-4 h-4 text-gray-600 " />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="center"
            className="bg-white rounded-xl shadow border border-gray-200 p-0"
          >
            <DropdownMenuItem className="hover:bg-gray-50 focus:bg-gray-50 p-0">
              <button
                onClick={async () => {
                  if (row.user_metadata.isAdminUser === 'true') {
                    return;
                  }
                  await updateUserRole('true', row.user_id);
                }}
                className="text-left w-full text-sm text-gray-900 bg-transparent border-none py-3 px-6 font-medium appearance-none outline-none"
              >
                Admin
              </button>
            </DropdownMenuItem>
            <DropdownMenuItem className="hover:bg-gray-50 focus:bg-gray-50 p-0">
              <button
                onClick={async () => {
                  if (row.user_metadata.isAdminUser === 'false') {
                    return;
                  }
                  await updateUserRole('false', row.user_id);
                }}
                className="text-left w-full text-sm text-gray-900 bg-transparent border-none py-3 px-6  font-medium appearance-none outline-none"
              >
                User
              </button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  );
};
