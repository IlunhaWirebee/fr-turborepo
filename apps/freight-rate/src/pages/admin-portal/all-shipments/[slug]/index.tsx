import { DashboardMainSectionSlot, DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { Sidebar } from '@/components/Dashboard/Sidebar';
import { ShipmentDetails } from '@/features/Dashboard/ShipmentDetailsFeature';

export async function getServerSideProps({ params }) {
  const shipmentId = params.slug;
  return { props: { shipmentId } };
}

export default function AllShipmentDetails({ shipmentId }) {
  return (
    <DashboardMainSlot>
      <DashboardMainSectionSlot isAdminPortal>
        <Sidebar isAdminPortal />
        <ShipmentDetails shipmentId={shipmentId} />
      </DashboardMainSectionSlot>
    </DashboardMainSlot>
  );
}
