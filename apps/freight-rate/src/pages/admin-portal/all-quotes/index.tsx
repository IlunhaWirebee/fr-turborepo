import { DashboardMainSectionSlot, DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Sidebar } from '@/components/Dashboard/Sidebar';
import { AllQuotesFeature } from '@/features/AdminPortal/AllQuotesFeature';

function AllQuotes() {
  return (
    <DashboardMainSlot>
      <DashboardMainSectionSlot isAdminPortal>
        <Sidebar isAdminPortal />
        <AllQuotesFeature />
      </DashboardMainSectionSlot>
    </DashboardMainSlot>
  );
}

export default AllQuotes;
