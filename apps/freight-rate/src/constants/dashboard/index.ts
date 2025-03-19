export const notificationOptions = [
  { label: 'Picked up status', value: 'shipmentPickedUpStatusChangeNotification' },
  { label: 'Collections', value: 'includeInARCollectionNotices' },
  { label: 'Out for Delivery Status', value: 'shipmentOutForDeliveryStatusChangeNotification' },
  { label: 'Invoices', value: 'invoiceNotification' },
  { label: 'Delivered Status', value: 'shipmentDeliveredStatusChangeNotification' },
  { label: 'Proof of Deliveries', value: 'proofOfDeliveryNotification' },
  { label: 'Additional Shipment Statuses', value: 'shipmentStatusChangeNotification' },
];
export const FIRST_PICKUP = 'First Pickup';
export const LAST_DROP = 'Last Drop';

export const POD_SIGNED_BY_REFERENCE_TYPE = 'Proof Of Delivery Signed By';
export const SHIPPER_REFERENCE_NUMBER = 'Shipper Reference Number';
export const CUSTOMER_PO_NUMBER = 'Customer PO Number';
export const allowedShipmentsDocuments = ['BOL', 'POD'];
