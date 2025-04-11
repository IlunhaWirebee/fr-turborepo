import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { useShipmentDetails } from '@/hooks/useShipmentDetails';
import { ShipmentHistoryLogs } from './ShipmentHistoryLogs';
import { ShipmentContentWrapper } from './ShipmentContentWrapper';
import { ShipmentPayments } from './ShipmentPayments';
import { ShipmentDocuments } from './ShipmentDocuments';
import { Button } from '@/components/Shared/Button';
import { ArrowLeftIcon } from 'lucide-react';
import { useState } from 'react';
import { CancelShipmentModal } from './CancelShipmentModal';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';

export const ShipmentDetailsFeature = ({ shipmentId }) => {
  return (
    <DashboardMainSectionSlot>
      <Sidebar />
      <ShipmentDetails shipmentId={shipmentId} />
    </DashboardMainSectionSlot>
  );
};

export const ShipmentDetails = ({ shipmentId }) => {
  const { getShipmentActivityLogs } = useShipmentDetails();
  getShipmentActivityLogs(shipmentId);
  return (
    <div className="w-full flex flex-col gap-14">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <HeadingH1 className="sm:text-3xl text-left">Shipment details</HeadingH1>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>{' '}
      <ShipmentDetailsBody shipmentId={shipmentId} />
    </div>
  );
};

const ShipmentDetailsBody = ({ shipmentId }) => {
  const { getAllShipmentDetails, getShipmentPaymentsDetails } = useShipmentDetails();
  const { isLoading, shipmentDetails } = getAllShipmentDetails(shipmentId);
  const { isPaymentDetailsLoading, paymentDetails, mutateShipmentPayments } =
    getShipmentPaymentsDetails(shipmentId);

  const [cancelShipmentModal, setCancelShipmentModal] = useState(false);

  return (
    <div className="grid gap-6">
      <div className="border border-gray-300 bg-white rounded-xl shadow-sm p-6">
        <div className="grid lg:grid-cols-[1fr_400px] gap-6">
          <ShipmentContentWrapper
            isLoading={isLoading}
            shipmentDetails={shipmentDetails}
            isPaymentDetailsLoading={isPaymentDetailsLoading}
            paymentStatus={paymentDetails?.paymentStatus || ''}
          />
          <ShipmentHistoryLogs shipmentId={shipmentId} />
        </div>
      </div>
      <ShipmentPayments
        isShipmentLoading={isLoading}
        shipmentDetails={shipmentDetails}
        paymentDetails={paymentDetails}
        isPaymentDetailsLoading={isPaymentDetailsLoading}
        mutateShipmentPayments={mutateShipmentPayments}
      />
      <ShipmentDocuments
        isLoading={isLoading}
        shipmentDocuments={shipmentDetails?.shipmentsDocuments}
      />

      {shipmentDetails && (
        <>
          <ShipmentButtons
            setCancelShipmentModal={setCancelShipmentModal}
            shipmentDetails={shipmentDetails}
          />
          <CancelShipmentModal
            setCancelShipmentModal={setCancelShipmentModal}
            shipmentDetails={shipmentDetails}
            cancelShipmentModal={cancelShipmentModal}
          />
        </>
      )}
    </div>
  );
};

const ShipmentButtons = ({ setCancelShipmentModal, shipmentDetails }) => {
  const allowedStatuses = [
    shipmentStatuses.committed,
    shipmentStatuses.quote,
    shipmentStatuses.quoted,
    shipmentStatuses.dispatched,
    shipmentStatuses.ready,
    shipmentStatuses.sent,
    shipmentStatuses.awaiting_payment,
  ];
  const isAfterInvoice = shipmentDetails.shipmentsDocuments.find(
    (doc) => doc.attachmentType === 'Invoice',
  );
  return (
    <div className="flex justify-between sm:flex-row flex-col gap-4">
      <Button
        variant={'tertiary-gray'}
        href={'/dashboard/all-shipments'}
        className="w-[103px]"
        type="button"
      >
        <ArrowLeftIcon className="w-5 h-5" strokeWidth={2} />
        Back
      </Button>
      {allowedStatuses.includes(shipmentDetails.status) &&
        !isAfterInvoice &&
        shipmentDetails.taiStatus !== shipmentStatuses.delivered && (
          <div className="flex gap-3 w-auto">
            <Button
              variant={'tertiary-gray'}
              className="w-[167px]"
              type="button"
              onClick={() => setCancelShipmentModal(true)}
            >
              Cancel shipment
            </Button>
          </div>
        )}
    </div>
  );
};
