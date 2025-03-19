import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { Button } from '@/components/Shared/Button';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { usePayments } from '@/hooks/usePayments';
import { DeletePaymentMethodModal } from './DeletePaymentMethodModal';
import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';
import { AddPaymentMethodModal } from '@/components/Dashboard/Payments/AddPaymentMethodModal';
import { PaymentsScreen } from './PaymentsScreen';
import { VerifyDwollaMicroDepositModal } from '@/components/Dashboard/Payments/VerifyDwollaMicroDepositModal';

export const PaymentsFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot>
        <Sidebar />
        <PaymentsMain />
      </DashboardMainSectionSlot>
    </>
  );
};

const PaymentsMain = () => {
  const [addModalState, setAddModalState] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState(false);
  const [initialValues, setInitialValues] = useState(false);
  const { user } = useRecoilValue(userState);
  const { getAllCustomerPaymentMethods } = usePayments();

  const [verifyMicroDepositModalState, setVerifyMicroDepositModalState] = useState(false);
  const [selectedFoundingSource, setSelectedFoundingSource] = useState(null);

  const {
    isLoading,
    stripePaymentMethods,
    dwollaFundingSources,
    stripeCustomerId,
    defaultPaymentMethod,
  } = getAllCustomerPaymentMethods();

  return (
    <div className="flex-1">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <HeadingH1 className="sm:text-3xl text-left">Payment methods</HeadingH1>
            <Paragraph>
              Your payment methods encompass all the avenues you've utilized for transactions.
            </Paragraph>
          </DashboardHeaderLeftSlot>
          {user?.isAdminUser === 'true' && (
            <Button
              variant={'tertiary-gray'}
              className="flex gap-2 items-center font-semibold min-w-[120px]"
              onClick={() => {
                setAddModalState(true);
              }}
            >
              <PlusIcon className="w-5 h-5" strokeWidth={2} /> <span>Add new</span>
            </Button>
          )}
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>
      <PaymentsScreen
        user={user}
        setAddModalState={setAddModalState}
        setDeleteModalState={setDeleteModalState}
        setInitialValues={setInitialValues}
        defaultPaymentMethod={defaultPaymentMethod}
        paymentMethods={[...stripePaymentMethods, ...dwollaFundingSources]}
        isLoading={isLoading}
        setVerifyMicroDepositModalState={setVerifyMicroDepositModalState}
        setSelectedFoundingSource={setSelectedFoundingSource}
      />
      <DeletePaymentMethodModal
        deleteModalState={deleteModalState}
        setDeleteModalState={setDeleteModalState}
        initialValues={initialValues}
      />
      {!isLoading && user?.isAdminUser === 'true' && (
        <AddPaymentMethodModal
          addModalState={addModalState}
          setAddModalState={setAddModalState}
          customerHavePaymentMethods={!!stripePaymentMethods.length}
          stripeCustomerId={stripeCustomerId}
        />
      )}
      <VerifyDwollaMicroDepositModal
        modalState={verifyMicroDepositModalState}
        setModalState={setVerifyMicroDepositModalState}
        selectedFoundingSource={selectedFoundingSource}
      />
    </div>
  );
};
