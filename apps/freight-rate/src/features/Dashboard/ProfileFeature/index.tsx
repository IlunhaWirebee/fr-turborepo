import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { ButtonGroup } from '@/components/Shared/ButtonGroup';
import { useState } from 'react';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import { PersonalDetailsScreen } from './components/PersonalDetailsScreen';
import { PasswordScreen } from './components/PasswordScreen';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { ReviewLinks } from '@/features/Dashboard/ProfileFeature/ReviewLinks';

export const ProfileFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot className="sm:pb-10">
        <Sidebar />
        <Profile />
      </DashboardMainSectionSlot>
    </>
  );
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState('personal-details');
  const profileOptions = [
    {
      label: 'Personal details',
      value: 'personal-details',
    },
    {
      label: 'Password',
      value: 'password',
    },
  ];

  return (
    <div className="flex-1">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            {activeTab === 'personal-details' ? (
              <>
                <HeadingH1 className="sm:text-3xl text-left">Profile</HeadingH1>
                <Paragraph>Update your personal details, and notification preferences.</Paragraph>
              </>
            ) : (
              <>
                <HeadingH1 className="sm:text-3xl text-left">Password</HeadingH1>
                <Paragraph>Please enter your current password to change your password.</Paragraph>
              </>
            )}
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
        <ButtonGroup options={profileOptions} onChange={(value) => setActiveTab(value)} />
      </DashboardHeaderMainSlot>
      {activeTab === 'personal-details' ? <PersonalDetailsScreen /> : <PasswordScreen />}
      <ReviewLinks />
    </div>
  );
};
