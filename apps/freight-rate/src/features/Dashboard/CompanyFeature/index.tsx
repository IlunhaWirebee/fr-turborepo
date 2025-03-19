import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { ButtonGroup } from '@/components/Shared/ButtonGroup';
import { useState } from 'react';
import { Button } from '@/components/Shared/Button';
import { PlusIcon } from 'lucide-react';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import { ManageUsersScreen } from './ManageUsersScreen';
import { CompanyDetailsScreen } from './CompanyDetailsScreen';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';

export const CompanyFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot>
        <Sidebar />
        <Company />
      </DashboardMainSectionSlot>
    </>
  );
};

const Company = () => {
  const [activeTab, setActiveTab] = useState('company-details');
  const [addModalState, setAddModalState] = useState(false);
  const { user } = useRecoilValue(userState);
  const companyOptions = [
    {
      label: user?.isIndividualUser === 'true' ? 'Account details' : 'Company details',
      value: 'company-details',
    },
    {
      label: 'Manage users',
      value: 'manage-users',
    },
  ];
  const pageTitle = user?.isIndividualUser === 'true' ? 'Account' : 'Company';
  const pageSubtitle =
    user?.isIndividualUser === 'true'
      ? 'Manage account information and preferences.'
      : 'Manage company information and preferences.';
  return (
    <div className="flex-1 overflow-hidden">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            {activeTab === 'company-details' ? (
              <>
                <HeadingH1 className="sm:text-3xl text-left">{pageTitle}</HeadingH1>
                <Paragraph>{pageSubtitle}</Paragraph>
              </>
            ) : (
              <>
                <HeadingH1 className="sm:text-3xl text-left">{pageTitle}</HeadingH1>
                <Paragraph>{pageSubtitle}</Paragraph>
              </>
            )}
          </DashboardHeaderLeftSlot>
          {activeTab === 'manage-users' && user?.isAdminUser === 'true' && (
            <Button
              variant={'tertiary-gray'}
              className="flex gap-2 items-center font-semibold"
              onClick={() => {
                setAddModalState(true);
              }}
            >
              <PlusIcon className="w-5 h-5" strokeWidth={2} /> <span>Add new user</span>
            </Button>
          )}
        </DashboardHeaderContentSlot>
        <ButtonGroup
          options={companyOptions}
          onChange={(value) => setActiveTab(value)}
          className="max-w-[280px]"
        />
      </DashboardHeaderMainSlot>

      {activeTab === 'company-details' ? (
        <CompanyDetailsScreen />
      ) : (
        <ManageUsersScreen addModalState={addModalState} setAddModalState={setAddModalState} />
      )}
    </div>
  );
};
