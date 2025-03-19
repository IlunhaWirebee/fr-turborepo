import { DashboardMainSectionSlot, DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Sidebar } from '@/components/Dashboard/Sidebar';
import { UsersFeature } from '@/features/AdminPortal/UsersFeature';

function Customers() {
  return (
    <DashboardMainSlot>
      <DashboardMainSectionSlot isAdminPortal>
        <Sidebar isAdminPortal />
        <UsersFeature />
      </DashboardMainSectionSlot>
    </DashboardMainSlot>
  );
}

export default Customers;
