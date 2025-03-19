import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { useState } from 'react';
import { ButtonGroup } from '@/components/Shared/ButtonGroup';
import { useShipments } from '@/hooks/useShipments';
import { ActiveShipmentsTable } from './ActiveShipmentsTable';
import { ShipmentsEmptyState } from './ShipmentsEmptyState';
import { ShipmentsSkeleton } from './ShipmentsSkeleton';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { DeliveredShipmentsTable } from './DeliveredShipmentsTable';
import { CanceledShipmentsTable } from './CanceledShipmentsTable';

export const AllShipmentsFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot>
        <Sidebar />
        <MyQuotes />
      </DashboardMainSectionSlot>
    </>
  );
};

const MyQuotes = () => {
  const [activeTab, setActiveTab] = useState('active');
  const myQuotesOptions = [
    {
      label: 'Active',
      value: 'active',
    },
    {
      label: 'Delivered',
      value: 'delivered',
    },
    {
      label: 'Canceled',
      value: 'canceled',
    },
  ];

  return (
    <div className="flex-1">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <HeadingH1 className="sm:text-3xl text-left">All shipments</HeadingH1>
            <Paragraph>
              Effortlessly handle and tailor your shipment details according to your preferences.
            </Paragraph>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
        <ButtonGroup
          options={myQuotesOptions}
          onChange={(value) => setActiveTab(value)}
          className="w-[270px] max-w-[270px]"
        />
      </DashboardHeaderMainSlot>
      <AllShipmentsScreen activeTab={activeTab} />
    </div>
  );
};

const AllShipmentsScreen = ({ activeTab }) => {
  const { getAllShipments } = useShipments();
  const { isLoading, shipmentsList } = getAllShipments();

  const activeShipments = shipmentsList?.filter((shipment) => {
    if (
      shipment.status === shipmentStatuses.delivered ||
      shipment.status === shipmentStatuses.canceled ||
      shipment.status === shipmentStatuses.pendingCancellation
    ) {
      return false;
    }
    return true;
  });
  const deliveredShipments = shipmentsList?.filter((shipment) => {
    if (shipment.status === shipmentStatuses.delivered) {
      return true;
    }
    return false;
  });
  const canceledShipments = shipmentsList?.filter((shipment) => {
    if (
      shipment.status === shipmentStatuses.canceled ||
      shipment.status === shipmentStatuses.pendingCancellation
    ) {
      return true;
    }
    return false;
  });
  return (
    <div className="pt-12 grid gap-6">
      {activeTab === 'active' && (
        <>
          {!isLoading && activeShipments.length > 0 && (
            <ActiveShipmentsTable shipmentList={activeShipments} />
          )}
          {isLoading && <ShipmentsSkeleton shipmentList={Array.from(Array(3).keys())} />}
          {!isLoading && activeShipments.length === 0 && <ShipmentsEmptyState />}
        </>
      )}
      {activeTab === 'delivered' && (
        <>
          {!isLoading && deliveredShipments.length > 0 && (
            <DeliveredShipmentsTable shipmentList={deliveredShipments || []} />
          )}
          {isLoading && <ShipmentsSkeleton shipmentList={Array.from(Array(3).keys())} />}
          {!isLoading && deliveredShipments.length === 0 && <ShipmentsEmptyState />}
        </>
      )}
      {activeTab === 'canceled' && (
        <>
          {!isLoading && canceledShipments.length > 0 && (
            <CanceledShipmentsTable shipmentList={canceledShipments || []} />
          )}
          {isLoading && <ShipmentsSkeleton shipmentList={Array.from(Array(3).keys())} />}
          {!isLoading && canceledShipments.length === 0 && <ShipmentsEmptyState />}
        </>
      )}
    </div>
  );
};
