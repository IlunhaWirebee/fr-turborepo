export enum AllPaymentsTablePaymentProcessor {
  STRIPE = 'stripe',
  DWOLLA = 'dwolla',
  EXTRA_CHARGE = 'extraCharge',
}
export interface PaymentsPaginationResponse {
  data: PaymentsRowData[];
  searchParams: any;
  lastPage: number;
  page: number;
  perPage: number;
}

export interface PaymentsRowData {
  companyId: number;
  shipmentId: number;
  amount: number;
  status: string;
  refundedAmount: number;
  transactionId: string;
  paymentProcessor: AllPaymentsTablePaymentProcessor;
  createdAt: string;
  companyName: string;
  shipmentStatus: string;
  paidByName: string;
}
