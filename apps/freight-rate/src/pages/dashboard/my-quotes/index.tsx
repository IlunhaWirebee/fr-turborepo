import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { MyQuotesFeature } from '@/features/Dashboard/MyQuotesFeature';

function ItemCatalog() {
  return (
    <DashboardMainSlot>
      <MyQuotesFeature />
    </DashboardMainSlot>
  );
}

export default ItemCatalog;
