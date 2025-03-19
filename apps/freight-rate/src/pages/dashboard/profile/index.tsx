import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { ProfileFeature } from '@/features/Dashboard/ProfileFeature';

function Profile() {
  return (
    <DashboardMainSlot>
      <ProfileFeature />
    </DashboardMainSlot>
  );
}

export default Profile;
