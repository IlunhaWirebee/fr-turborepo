import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { ShipmentDetailsFeature } from '@/features/Dashboard/ShipmentDetailsFeature';

export async function getServerSideProps({ params }) {
  const shipmentId = params.slug;
  return { props: { shipmentId } };
}

export default function ShipmentDetails({ shipmentId }) {
  return (
    <DashboardMainSlot>
      <ShipmentDetailsFeature shipmentId={shipmentId} />
    </DashboardMainSlot>
  );
}
