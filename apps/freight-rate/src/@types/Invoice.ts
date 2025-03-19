export interface InvoiceItem {
  id?: string;
  companyId?: string;
  shipmentId: number;
  invoiceId: number;
  invoiceNumber: string;
  paymentType: string;
  invoiceDate: string;
  totalAmount: number;
  paymentStatus: string;
  invoiceDocument: {
    attachmentUrl: string;
  };
  isCreatedFromTaiAfterSync?: boolean;
}
