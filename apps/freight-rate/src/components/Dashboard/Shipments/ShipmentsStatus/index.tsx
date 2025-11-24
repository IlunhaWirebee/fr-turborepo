import { cn } from '@/lib/utils';

export const shipmentStatuses = {
  committed: 'Committed',
  complete: 'Complete',
  quote: 'Quote',
  quoted: 'Quoted',
  booked: 'Booked',
  awaiting_payment: 'Awaiting Payment',
  ready: 'Ready',
  sent: 'Sent',
  dispatched: 'Dispatched',
  inTransit: 'In Transit',
  outForDelivery: 'Out for Delivery',
  delivered: 'Delivered',
  canceled: 'Canceled',
  pendingCancellation: 'Pending cancellation',
};
export const shipmentPaymentStatuses = {
  paid: 'Paid',
  unpaid: 'Unpaid',
  pending: 'Pending',
  awaiting_payment: 'Awaiting Payment',
  refunded: 'Refunded',
  partially_refunded: 'Partially Refunded',
  pending_refund: 'Pending Refund',
  awaiting_refund: 'Awaiting Refund',
  cancelled: 'Cancelled',
  failed: 'Failed',
};

export const ShipmentsStatus = ({ status }) => {
  const statusStyles = {
    [shipmentStatuses.committed]: 'bg-blue-light-50 text-blue-light-700 hover:text-blue-light-800',
    [shipmentStatuses.booked]: 'bg-blue-light-50 text-blue-light-700 hover:text-blue-light-800',
    [shipmentStatuses.awaiting_payment]: 'bg-[#FFF1F3] text-[#C01048] hover:opacity-80',
    [shipmentStatuses.ready]: 'bg-blue-light-50 text-blue-light-700 hover:text-blue-light-800',
    [shipmentStatuses.sent]: 'bg-blue-light-50 text-blue-light-700 hover:text-blue-light-800',
    [shipmentStatuses.dispatched]: 'bg-purple-50 text-purple-700 hover:text-purple-800',
    [shipmentStatuses.inTransit]: 'bg-golden-200 text-golden-700 hover:text-golden-800',
    [shipmentStatuses.outForDelivery]:
      'bg-golden-200 text-freight-rate-primary-700 hover:text-freight-rate-primary-800',
    [shipmentStatuses.delivered]: 'bg-success-50 text-success-700 hover:text-success-800',
    [shipmentStatuses.canceled]: 'bg-gray-100 text-gray-700 hover:text-gray-800',
    [shipmentStatuses.pendingCancellation]: 'bg-gray-100 text-gray-700 hover:text-gray-800',
  };
  return (
    <div
      className={cn(
        'flex gap-2 px-2 py-0.5 font-medium rounded-[16px] text-xs text-center justify-center w-auto items-center whitespace-pre',
        statusStyles[status],
      )}
    >
      {status}
    </div>
  );
};

export const ShipmentsPaymentStatus = ({ status }) => {
  const statusStyles = {
    [shipmentPaymentStatuses.paid]: 'bg-success-50 text-success-700 hover:text-success-800',
    [shipmentPaymentStatuses.unpaid]: 'bg-[#FFF1F3] text-[#C01048] hover:opacity-80',
    [shipmentPaymentStatuses.pending]: 'bg-orange-50 text-orange-600 hover:opacity-80',
    [shipmentPaymentStatuses.awaiting_payment]: 'bg-[#FFF1F3] text-[#C01048] hover:opacity-80',
    [shipmentPaymentStatuses.cancelled]: 'bg-error-100 text-error-600 hover:opacity-80',
    [shipmentPaymentStatuses.refunded]:
      'bg-blue-light-50 text-blue-light-700 hover:text-blue-light-800',
    [shipmentPaymentStatuses.partially_refunded]:
      'bg-blue-light-50 text-blue-light-700 hover:text-blue-light-800',
    [shipmentPaymentStatuses.awaiting_refund]:
      'bg-purple-50 text-indigo-500 hover:text-indigo-600 ',
    [shipmentPaymentStatuses.failed]:
      'bg-error-100 text-error-600 hover:text-error-800 border border-error-300',
  };
  return (
    <div
      className={cn(
        'flex gap-2 px-2 py-0.5 font-medium rounded-[16px] text-xs text-center justify-center w-auto items-center whitespace-pre',
        statusStyles[status],
      )}
    >
      {status}
    </div>
  );
};
