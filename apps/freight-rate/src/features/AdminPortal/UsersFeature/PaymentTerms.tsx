import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/Shared/DropdownMenu';
import { ApiService } from '@/lib/services';
import { cn } from '@/lib/utils';
import { UserPaymentTerms } from '@/server/db/schema';
import { ChevronDown } from 'lucide-react';
import { useCallback, useState } from 'react';

export const PaymentTerms = ({ selectedPaymentTerms, taiCustomerId, mutate }) => {
  const { updateUserPaymentTerms, isLoading } = useUpdateUserPaymentTerms({ mutate });

  if (!selectedPaymentTerms) {
    return <span className="text-sm text-gray-900 font-medium pl-2">N/A</span>;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        asChild
        className={cn('[&>svg]:data-[state=open]:rotate-180 py-1 px-2 rounded-sm relative')}
        disabled={isLoading || !taiCustomerId}
      >
        <button className="text-left text-sm text-gray-900 font-medium flex gap-1 items-center appearance-none outline-none relative">
          <span>{selectedPaymentTerms.split('_').join(' ')}</span>
          <ChevronDown className="w-4 h-4 text-gray-600 " />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        className="bg-white rounded-xl shadow border border-gray-200 p-0"
      >
        {Object.keys(UserPaymentTerms).map((key) => {
          return (
            <DropdownMenuItem className="hover:bg-gray-50 focus:bg-gray-50 p-0">
              <button
                onClick={async () => {
                  await updateUserPaymentTerms(UserPaymentTerms[key], taiCustomerId);
                }}
                className="text-left w-full text-sm text-gray-900 bg-transparent border-none py-3 px-6 font-medium appearance-none outline-none"
              >
                {UserPaymentTerms[key].split('_').join(' ')}
              </button>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const useUpdateUserPaymentTerms = ({ mutate }) => {
  const [isLoading, setIsLoading] = useState(false);
  const updateUserPaymentTerms = useCallback(async (terms, taiCustomerId) => {
    setIsLoading(true);
    try {
      mutate((data) => {
        if (!data) return;
        const updatedUsers = data.internalUsers.map((internalUser) => {
          if (internalUser.customerId === taiCustomerId) {
            return { ...internalUser, paymentTerms: terms };
          }
          return internalUser;
        });
        return { ...data, internalUsers: updatedUsers };
      });
      await ApiService.post('/api/v2/admin/post/updateAllCompanyUsersPaymentTerms', {
        terms,
        taiCustomerId,
      });
      mutate();
    } catch (error) {
      console.error('Error updating payment terms:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    updateUserPaymentTerms,
  };
};
