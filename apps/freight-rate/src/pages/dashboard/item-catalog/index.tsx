import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { ItemCatalogFeature } from '@/features/Dashboard/ItemCatalogFeature';

function ItemCatalog() {
  return (
    <DashboardMainSlot>
      <ItemCatalogFeature />
    </DashboardMainSlot>
  );
}

export default ItemCatalog;
