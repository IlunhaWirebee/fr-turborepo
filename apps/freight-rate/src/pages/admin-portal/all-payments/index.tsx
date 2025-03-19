import { DashboardMainSectionSlot, DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Sidebar } from '@/components/Dashboard/Sidebar';
import { AllPaymentsFeature } from '@/features/AdminPortal/AllPaymentsFeature';

function AllPayments() {
  return (
    <DashboardMainSlot>
      <DashboardMainSectionSlot isAdminPortal>
        <Sidebar isAdminPortal />
        <AllPaymentsFeature />
      </DashboardMainSectionSlot>
    </DashboardMainSlot>
  );
}

export default AllPayments;
