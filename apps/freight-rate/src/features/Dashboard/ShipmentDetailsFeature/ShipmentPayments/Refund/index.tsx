import { ShipmentTransaction } from '@/@types/Shipments';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { Alert } from '@/components/Shared/Alert';
import { fetcher } from '@/lib/fetcher';
import useSWR from 'swr';

export const RefundAlert = ({
  shipmentId,
  transactions,
  shipmentStatus,
  paidAmount,
}: {
  shipmentId: number;
  transactions: ShipmentTransaction[];
  shipmentStatus: string;
  paidAmount: number | undefined;
}) => {
  const { isLoading, data } = useSWR<{ reason: string }>(
    `/api/v2/get/getShipmentCancelationReason/${shipmentId}`,
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  if (!transactions.length) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="p-6 pt-0">
        <div className="p-4 flex gap-3 rounded-md border border-gray-200">
          <div className="w-5 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-24 h-10 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
      </div>
    );
  }

  if (!paidAmount) {
    return (
      <div className="p-6 pt-0">
        <FoundReturned reason={data?.reason} />
      </div>
    );
  }

  if (shipmentStatus === shipmentStatuses.pendingCancellation) {
    return (
      <div className="p-6 pt-0">
        <EstimatedRefundAlert reason={data?.reason} />
      </div>
    );
  }

  if (shipmentStatus === shipmentStatuses.canceled) {
    return (
      <div className="p-6 pt-0">
        <AwaitingForRefundAlert reason={data?.reason} showAwaitingText={transactions.length} />
      </div>
    );
  }

  return null;
};

export const EstimatedRefundAlert = ({ reason }) => {
  return (
    <div>
      <Alert
        variant="warning"
        iconClassName="text-warning-600"
        className="text-warning-700"
        headingClassName="text-warning-700 leading-[20px]"
        title="Shipment cancelation request has been sent"
        text={reason ? `Reason: ${reason || ''}.` : ''}
      />
    </div>
  );
};
export const AwaitingForRefundAlert = ({ reason, showAwaitingText }) => {
  return (
    <div>
      <Alert
        variant="warning"
        iconClassName="text-warning-600"
        className="text-warning-700"
        headingClassName="text-warning-700 leading-[20px]"
        title="Shipment was canceled"
        text={reason ? `Reason: ${reason || ''}.` : ''}
        children={showAwaitingText ? <div>Awaiting for the refund to be processed.</div> : ''}
      />
    </div>
  );
};
export const FoundReturned = ({ reason }) => {
  return (
    <Alert
      variant={'blue'}
      title="Refunds take 5-10 days to appear"
      text={reason ? `Reason: ${reason || ''}.` : ''}
      iconClassName="w-5 top-0"
    ></Alert>
  );
};
