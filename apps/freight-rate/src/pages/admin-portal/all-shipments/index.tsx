import { DashboardMainSectionSlot, DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Sidebar } from '@/components/Dashboard/Sidebar';
import { AllShipmentsFeature } from '@/features/AdminPortal/AllShipmentsFeature';

function AllShipments() {
  return (
    <DashboardMainSlot>
      <DashboardMainSectionSlot isAdminPortal>
        <Sidebar isAdminPortal />
        <AllShipmentsFeature />
      </DashboardMainSectionSlot>
    </DashboardMainSlot>
  );
}

export default AllShipments;
