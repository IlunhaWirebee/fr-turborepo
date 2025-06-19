import { LastShipmentPriceLineItemsHistoryDiff } from '@/lib/api-helpers/paymentLineItems';

export interface ExtraChargeEmailBody {
  email: string;
  shipmentId: string;
  customerName: string;
  pickUpLocation: string;
  dropOffLocation: string;
  additionalCharge: string;
  paymentPageLink?: string;
  isBeforeInvoicing?: boolean;
  lastLineItemsHistoryDiff: LastShipmentPriceLineItemsHistoryDiff[];
}
