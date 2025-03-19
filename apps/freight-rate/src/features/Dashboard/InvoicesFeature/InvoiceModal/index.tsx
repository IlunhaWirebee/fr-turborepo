import { InvoiceItem } from '@/@types/Invoice';
import { Amount } from '@/components/Shared/Amount';
import { ReceiptCheck } from '@/components/Shared/Icons';
import { Modal } from '@/components/Shared/Modal';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { format } from 'date-fns';

export const InvoiceModal = ({
  modalState,
  setModalState,
  initialValues,
}: {
  modalState: boolean;
  setModalState: (state: boolean) => void;
  initialValues: InvoiceItem;
}) => {
  return (
    <Modal
      modalState={modalState}
      onCloseModal={() => setModalState(false)}
      className="p-0 items-start max-w-[400px] w-[90vw] min-w-[330px]  h-[90vh] md:h-auto overflow-y-auto"
    >
      <div className="p-6 w-full">
        <div className="grid gap-3 pb-5">
          <div className="w-14 h-14 bg-indigo-100 rounded-full border-8 border-indigo-50 justify-center items-center flex">
            <ReceiptCheck className="w-6 h-6 text-gray-700" />
          </div>
          <div className="flex items-center">
            <HeadingH4>Invoice ID</HeadingH4>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_141px] border-b border-gray-200 font-medium text-sm">
          <div className="py-4">Shipment ID</div>
          <div className="px-6 py-4">{initialValues.shipmentId}</div>
        </div>

        <div className="grid grid-cols-[1fr_141px] border-b border-gray-200 font-medium text-sm">
          <div className="py-4">Invoice number</div>
          <div className="px-6 py-4">{initialValues.invoiceNumber}</div>
        </div>

        <div className="grid grid-cols-[1fr_141px] border-b border-gray-200 font-medium text-sm">
          <div className="py-4">Type</div>
          <div className="px-6 py-4">{initialValues.paymentType}</div>
        </div>

        <div className="grid grid-cols-[1fr_141px] border-b border-gray-200 font-medium text-sm">
          <div className="py-4">Date</div>
          <div className="px-6 py-4">
            {format(new Date(initialValues.invoiceDate), 'MMM d, yyyy')}{' '}
          </div>
        </div>
        <div className="grid grid-cols-[1fr_141px] font-medium text-sm">
          <div className="py-4">Amount</div>
          <div className="px-6 py-4">
            <Amount
              amount={initialValues.totalAmount}
              paddingAfterSuffix
              coinsClassName="tabular-nums tracking-tight"
              bodyClassName="whitespace-nowrap"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};
