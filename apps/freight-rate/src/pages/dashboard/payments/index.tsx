import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { PaymentsFeature } from '@/features/Dashboard/PaymentsFeature';

function Payments() {
  return (
    <DashboardMainSlot>
      <PaymentsFeature />
    </DashboardMainSlot>
  );
}

export default Payments;
