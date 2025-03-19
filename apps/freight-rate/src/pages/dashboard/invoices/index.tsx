import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { InvoicesFeature } from '@/features/Dashboard/InvoicesFeature';

function Invoices() {
  return (
    <DashboardMainSlot>
      <InvoicesFeature />
    </DashboardMainSlot>
  );
}

export default Invoices;
