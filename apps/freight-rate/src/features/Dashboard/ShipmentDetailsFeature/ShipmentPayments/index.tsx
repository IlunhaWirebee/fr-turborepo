import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import {
  ShipmentDetails,
  ShipmentExtraCharge,
  ShipmentPaymentDetails,
  ShipmentPriceLineItem,
} from '@/@types/Shipments';
import { Fragment, useMemo } from 'react';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { RefundAlert } from './Refund';
import { AdditionalCharges } from './AdditionalCharges';
import { Transactions } from './Transactions';
import { UnpaidAdditionalCharges } from './UnpaidAdditionalCharges';
import { DWOLLA_PROCESSED_STATUS } from '@/constants/dwolla';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/Shared/Accordion';
import { Amount } from '@/components/Shared/Amount';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { OverpaidAmount } from '@/features/Dashboard/ShipmentDetailsFeature/ShipmentPayments/OverpaidAmount';
import { useGetUserPaymentTerms } from '@/hooks/useUser';

interface ShipmentPaymentsProps {
  isShipmentLoading: boolean;
  shipmentDetails: ShipmentDetails | undefined;
  paymentDetails: ShipmentPaymentDetails | undefined;
  isPaymentDetailsLoading: boolean;
  mutateShipmentPayments?: () => void;
}

const canceledStatuses = [shipmentStatuses.pendingCancellation, shipmentStatuses.canceled];

export const ShipmentPayments = ({
  isShipmentLoading,
  shipmentDetails,
  paymentDetails,
  isPaymentDetailsLoading,
  mutateShipmentPayments,
}: ShipmentPaymentsProps) => {
  const paidAmount = useMemo(() => {
    if (!paymentDetails) {
      return 0;
    }
    return paymentDetails.transactions.reduce((acc, item) => {
      if (item.dwollaFoundingSourceId && item.status !== DWOLLA_PROCESSED_STATUS) {
        return acc;
      }
      if (item.bankAccountType && item.status === StripeTransactionStatuses.Pending) {
        return acc;
      }
      if (item.status === StripeTransactionStatuses.Failed) {
        return acc;
      }
      if (item.totalAmount === item.totalRefunded) {
        return acc;
      }
      if (!item.totalAmount && item.totalRefunded) {
        return acc - item.totalRefunded;
      }
      if (item.totalAmount && item.totalRefunded) {
        return acc + item.totalAmount - item.totalRefunded;
      }
      return acc + item.totalAmount;
    }, 0);
  }, [paymentDetails]);

  const pendingAmount = useMemo(() => {
    if (!paymentDetails) {
      return 0;
    }
    return paymentDetails?.transactions.reduce((acc, item) => {
      if (item.bankAccountType && item.status === StripeTransactionStatuses.Pending) {
        return acc + item.totalAmount;
      }
      if (item.status === StripeTransactionStatuses.Failed) {
        return acc;
      }
      return acc;
    }, 0);
  }, [paymentDetails]);

  useGetUserPaymentTerms();

  return (
    <>
      <Accordion type="multiple" defaultValue={['payments', '']}>
        <AccordionItem
          value={`payments`}
          className="border border-gray-300 bg-white rounded-xl  data-[state=open]:pb-0"
        >
          <AccordionTrigger className="px-6 py-[21px] hover:no-underline items-start [&[data-state]>svg]:w-5 [&[data-state]>svg]:h-5">
            <div className="flex flex-col gap-1 items-start">
              <HeadingH4>Shipment totals</HeadingH4>
              <Paragraph className="text-sm text-left">
                Here is the list of all associated charges for your reference.
              </Paragraph>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pt-0 w-full" childrenClassName="pb-0">
            <div>
              <div className="grid md:grid-cols-1">
                {isShipmentLoading ||
                  (isPaymentDetailsLoading && (
                    <>
                      <div className="py-4 px-6 flex gap-3">
                        {' '}
                        <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                      </div>
                      <div className="py-4 px-6 flex gap-3">
                        {' '}
                        <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                      </div>
                    </>
                  ))}
                {!isShipmentLoading &&
                  shipmentDetails &&
                  paymentDetails &&
                  !isPaymentDetailsLoading && (
                    <>
                      <div className="px-6 ">
                        <div className="w-full h-[1px] bg-gray-200"></div>
                      </div>
                      <div className="py-4 px-6 flex gap-3 ">
                        <div className="w-full">
                          {paymentDetails?.priceLineItems.length ? (
                            <ShipmentTotalAfterInvoice
                              priceLineItems={paymentDetails.priceLineItems}
                            />
                          ) : (
                            <ShipmentTotalBeforeInvoice
                              shipmentDetails={shipmentDetails}
                              paymentDetails={paymentDetails}
                            />
                          )}
                          <div>
                            <div className="w-full h-[1px] bg-gray-200 my-4"></div>
                            <TotalBlock priceTotal={paymentDetails.totalSell} />
                            <div className="w-full h-[1px] bg-gray-200 my-4"></div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-normal text-gray-900">Paid:</span>
                              <span className="text-xl text-success-600 font-bold">
                                {paymentDetails && (
                                  <Amount
                                    amount={paidAmount || 0}
                                    paddingAfterSuffix
                                    coinsClassName="tabular-nums tracking-tight"
                                  />
                                )}
                              </span>
                            </div>
                            {!!pendingAmount && (
                              <div className="flex justify-between items-center my-1.5">
                                <span className="text-sm font-normal text-gray-900">Pending:</span>
                                <span className="text-xl text-orange-600 font-bold">
                                  {paymentDetails && (
                                    <Amount
                                      amount={pendingAmount || 0}
                                      paddingAfterSuffix
                                      coinsClassName="tabular-nums tracking-tight"
                                    />
                                  )}
                                </span>
                              </div>
                            )}
                            {!!paymentDetails?.extraCharges.length && (
                              <UnpaidAdditionalCharges extraCharges={paymentDetails.extraCharges} />
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
              </div>
              <OverpaidAmount paidAmount={paidAmount} totalAmount={shipmentDetails?.totalSell} />
              {!!shipmentDetails && paymentDetails && !isPaymentDetailsLoading ? (
                <>
                  <Transactions
                    transactions={paymentDetails.transactions}
                    shipmentStatus={shipmentDetails.status}
                    paidAmount={paidAmount}
                    totalAmount={shipmentDetails.totalSell}
                    mutateShipmentPayments={mutateShipmentPayments}
                  />
                  {canceledStatuses.includes(shipmentDetails.status) && (
                    <RefundAlert
                      shipmentId={shipmentDetails.shipmentId}
                      transactions={paymentDetails.transactions}
                      shipmentStatus={shipmentDetails.status}
                      paidAmount={paidAmount}
                    />
                  )}
                </>
              ) : (
                ''
              )}

              {!!paymentDetails?.extraCharges.length &&
                shipmentDetails &&
                !canceledStatuses.includes(shipmentDetails.status) &&
                !!paymentDetails.extraCharges.find((i: any) => i.status === 'Pending') && (
                  <AdditionalCharges
                    shipmentDetails={shipmentDetails}
                    paymentDetails={paymentDetails}
                    isFirstPayment={!paidAmount && !pendingAmount}
                  />
                )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
};

const AdditionalChargesList = ({ extraCharges }: { extraCharges: ShipmentExtraCharge[] }) => {
  const filteredExtraCharges = extraCharges?.filter(
    (extraChargeItem) =>
      !extraChargeItem.createdBeforeMainPayment && !extraChargeItem.createdBasedOnFailedPayment,
  );
  return (
    <>
      {!!extraCharges.length &&
        filteredExtraCharges.map((extraCharge, index) => (
          <Fragment key={extraCharge.id}>
            <div className="flex gap-1">
              <div className="text-gray-400 flex">
                Additional charge {!!filteredExtraCharges.length ? index + 1 : ''}:
              </div>
              {extraCharge.status === 'Pending' && (
                <div className="text-xs flex items-center gap-1 bg-error-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
                  <span className="text-error-700 font-medium">Unpaid</span>
                </div>
              )}
            </div>
            <div className="justify-self-end text-black font-semibold flex">
              <Amount
                amount={extraCharge.additionalCharge}
                paddingAfterSuffix
                className="tabular-nums tracking-tight"
              />
            </div>
          </Fragment>
        ))}
    </>
  );
};

const TotalBlock = ({ priceTotal }: { priceTotal: number }) => {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm font-medium text-gray-900">Total:</span>
      <span className="text-xl text-gray-900 font-bold">
        <Amount
          amount={priceTotal}
          paddingAfterSuffix
          coinsClassName="tabular-nums tracking-tight"
        />
      </span>
    </div>
  );
};
const ShipmentTotalBeforeInvoice = ({
  shipmentDetails,
  paymentDetails,
}: {
  shipmentDetails: ShipmentDetails;
  paymentDetails: ShipmentPaymentDetails;
}) => {
  return (
    <div className="grid grid-cols-2 text-sm gap-2">
      {shipmentDetails.priceLineHaul ? (
        <>
          <div className="text-gray-400">Rate:</div>
          <div className="justify-self-end text-black font-semibold">
            <Amount
              amount={shipmentDetails.priceLineHaul}
              paddingAfterSuffix
              className="tabular-nums tracking-tight"
            />
          </div>
          <div className="text-gray-400 whitespace-nowrap">Fuel Surcharge:</div>
          <div className="justify-self-end text-black font-semibold">
            <Amount
              amount={shipmentDetails.priceFuelSurcharge}
              paddingAfterSuffix
              className="tabular-nums tracking-tight"
            />
          </div>
          <div className="text-gray-400 flex">Accessorials:</div>
          <div className="justify-self-end text-black font-semibold flex">
            <Amount
              amount={shipmentDetails.accessorialsSum}
              paddingAfterSuffix
              className="tabular-nums tracking-tight"
            />
          </div>
        </>
      ) : (
        <>
          {' '}
          <div className="text-gray-400">Rate:</div>
          <div className="justify-self-end text-black font-semibold">
            <Amount
              amount={
                paymentDetails.firstPaidAmount
                  ? paymentDetails.firstPaidAmount
                  : shipmentDetails.totalSell
              }
              paddingAfterSuffix
              className="tabular-nums tracking-tight"
            />
          </div>
        </>
      )}

      {paymentDetails && <AdditionalChargesList extraCharges={paymentDetails.extraCharges} />}
    </div>
  );
};
const ShipmentTotalAfterInvoice = ({
  priceLineItems,
}: {
  priceLineItems: ShipmentPriceLineItem[];
}) => {
  return (
    <div className="grid grid-cols-2 text-sm gap-2">
      {priceLineItems.map((item, index) => (
        <Fragment key={index}>
          <div className="text-gray-400">{item.description}:</div>
          <div className="justify-self-end text-black font-semibold">
            <Amount
              amount={item.amount}
              paddingAfterSuffix
              className="tabular-nums tracking-tight"
            />
          </div>
        </Fragment>
      ))}
    </div>
  );
};
