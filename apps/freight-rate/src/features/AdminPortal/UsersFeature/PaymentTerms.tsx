import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/Shared/DropdownMenu';
import { ApiService } from '@/lib/services';
import { cn } from '@/lib/utils';
import { UserPaymentTerms } from '@/server/db/schema';
import { ChevronDown, Pencil } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Modal } from '@/components/Shared/Modal';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Button } from '@/components/Shared/Button';
import { useRecoilState } from 'recoil';
import { userState } from '@/states/user';

export const PaymentTerms = ({ paymentTerms, taiCustomerId, mutate }) => {
  const { updateUserPaymentTerms, isLoading } = useUpdateUserPaymentTerms({ mutate });
  const [user] = useRecoilState(userState);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPaymentTerms, setSelectedPaymentTerms] = useState(paymentTerms);

  if (!paymentTerms) {
    return <span className="text-sm text-gray-900 font-medium pl-2">N/A</span>;
  }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          asChild
          className={cn('[&>svg]:data-[state=open]:rotate-180 py-1 px-2 rounded-sm relative')}
          disabled={isLoading || !taiCustomerId}
        >
          <button className="text-left text-sm text-gray-900 font-medium flex gap-1 items-center appearance-none outline-none relative">
            <span>{paymentTerms.split('_').join(' ')}</span>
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
                  onClick={() => {
                    setSelectedPaymentTerms(UserPaymentTerms[key]);
                    setIsModalOpen(true);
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
      <UpdateCompanyPaymentTermsModal
        modalState={isModalOpen}
        setModalState={setIsModalOpen}
        isLoading={isLoading}
        isIndividualUser={user?.user?.isIndividualUser === 'true'}
        handleSubmit={async () => {
          await updateUserPaymentTerms(selectedPaymentTerms, taiCustomerId);
          setIsModalOpen(false);
        }}
        companyName={user?.user?.companyName}
        newPaymentTerms={selectedPaymentTerms}
      />
    </>
  );
};

export const UpdateCompanyPaymentTermsModal = ({
  modalState,
  setModalState,
  isLoading,
  handleSubmit,
  companyName,
  isIndividualUser,
  newPaymentTerms,
}: {
  modalState: boolean;
  setModalState: (value: boolean) => void;
  handleSubmit?: any;
  isLoading?: boolean;
  companyName: string;
  isIndividualUser?: boolean;
  newPaymentTerms?: string;
}) => {
  return (
    <>
      <Modal
        modalState={modalState}
        className="p-6 items-start md:w-[400px] max-w-[400px] w-[90vw] min-w-[330px]"
        closeIconClassName="top-[26px] right-[26px] w-6 h-6"
        onCloseModal={() => {
          setModalState(false);
        }}
      >
        <div className="flex flex-col gap-4">
          <div className="w-12 h-12  bg-warning-100 rounded-[28px] border-8 border-warning-50 justify-center items-center inline-flex">
            <Pencil className="w-5 h-5 relative flex-col justify-start items-start flex text-warning-600" />
          </div>
          <div className="flex flex-col gap-1">
            <HeadingH4>Update Payment terms</HeadingH4>
            <Paragraph className="text-sm">
              Are you sure you want to update the payment terms to{' '}
              <span className="font-semibold">{newPaymentTerms.split('_').join(' ')}</span> for{' '}
              <span className="font-semibold"> {companyName} </span>{' '}
              {isIndividualUser ? 'account' : 'company'}?
            </Paragraph>
            <Paragraph className="text-sm">
              This change will apply to all customers inside the{' '}
              {isIndividualUser ? 'account' : 'company'}.
            </Paragraph>
          </div>
        </div>

        <div className="w-full mt-8 flex justify-between gap-3">
          <Button
            variant={'tertiary-gray'}
            className="w-full"
            onClick={() => {
              setModalState(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant={'tertiary'}
            className="w-full"
            type="submit"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={isLoading}
          >
            Update
          </Button>
        </div>
      </Modal>
    </>
  );
};

const useUpdateUserPaymentTerms = ({ mutate }) => {
  const [isLoading, setIsLoading] = useState(false);
  const updateUserPaymentTerms = useCallback(async (terms, taiCustomerId) => {
    setIsLoading(true);
    try {
      await ApiService.post('/api/v2/admin/post/updateAllCompanyUsersPaymentTerms', {
        terms,
        taiCustomerId,
      });
      await mutate();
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
