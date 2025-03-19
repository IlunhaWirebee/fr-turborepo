import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { CompanyFeature } from '@/features/Dashboard/CompanyFeature';

function Company() {
  return (
    <DashboardMainSlot>
      <CompanyFeature />
    </DashboardMainSlot>
  );
}

export default Company;
