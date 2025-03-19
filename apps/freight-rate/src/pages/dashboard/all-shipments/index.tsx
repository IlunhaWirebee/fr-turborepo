import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { AllShipmentsFeature } from '@/features/Dashboard/AllShipmentsFeature';

function AllShipments() {
  return (
    <DashboardMainSlot>
      <AllShipmentsFeature />
    </DashboardMainSlot>
  );
}

export default AllShipments;
