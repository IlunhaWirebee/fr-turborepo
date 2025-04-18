import { DwollaPaymentData, StripePaymentData } from '@/components/Shared/PaymentData';
import { format } from 'date-fns';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { Landmark, TimerIcon, X } from 'lucide-react';
import {
  DWOLLA_CANCELLED_STATUS,
  DWOLLA_FAILED_STATUS,
  DWOLLA_PENDING_STATUS,
  DWOLLA_PROCESSED_STATUS,
} from '@/constants/dwolla';
import { Fragment, useMemo } from 'react';
import { Amount } from '@/components/Shared/Amount';
import { Check } from '@/components/Shared/Icons';
import { StripePaymentTypes } from '@/@types/Payments';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { cn } from '@/lib/utils';
import { ShipmentTransaction } from '@/server/db/schema';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { RefundButton } from '@/features/Dashboard/ShipmentDetailsFeature/ShipmentPayments/Refund';

export const Transactions = ({
  transactions,
  shipmentStatus,
  paidAmount,
  totalAmount,
  mutateShipmentPayments,
}: {
  transactions: ShipmentTransaction[];
  shipmentStatus: string;
  paidAmount: number | undefined;
  totalAmount: number | undefined;
  mutateShipmentPayments: () => void;
}) => {
  if (!transactions.length) {
    return null;
  }
  return (
    <>
      <div className="p-6">
        <div className="px-6 bg-gray-50 rounded-xl flex flex-col">
          {transactions.map((transaction) => {
            return (
              <Fragment key={transaction.id}>
                {transaction.stripeCustomerId && (
                  <StripeTransaction
                    transaction={transaction}
                    paidAmount={paidAmount}
                    totalAmount={totalAmount}
                    mutateShipmentPayments={mutateShipmentPayments}
                  />
                )}
                {transaction.dwollaFoundingSourceId && transaction.dwollaBankAccNum && (
                  <DwollaTransaction transaction={transaction} shipmentStatus={shipmentStatus} />
                )}
                {transaction.isPaymentFromTai && (
                  <TaiTransaction transaction={transaction} shipmentStatus={shipmentStatus} />
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
    </>
  );
};

const StripeTransaction = ({
  transaction,
  paidAmount,
  totalAmount,
  mutateShipmentPayments,
}: {
  transaction: ShipmentTransaction;
  paidAmount: number;
  totalAmount: number;
  mutateShipmentPayments: () => void;
}) => {
  const overpaidAmount = useMemo(() => {
    const shipmentTotal = totalAmount || 0;
    if (shipmentTotal >= paidAmount) {
      return 0;
    }
    return roundToTwoDigitsAfterComma(paidAmount - shipmentTotal);
  }, [paidAmount, totalAmount]);

  return (
    <div
      className="flex justify-between py-4 border-b border-b-gray-200 last:border-none sm:flex-row flex-col gap-2 sm:gap-0"
      key={transaction.lastFour}
    >
      <div className="flex flex-col gap-1">
        {transaction.isPaymentFromTai ? (
          <div className="flex gap-3 items-center">
            <Landmark className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-900 font-medium">{transaction.method}</span>
          </div>
        ) : (
          <StripePaymentData
            className="p-0 "
            paymentData={{
              card: {
                brand: transaction.cardType,
                last4: transaction.lastFour,
                exp_month: transaction.expMonth,
                exp_year: transaction.expYear,
              },
              us_bank_account: {
                account_type: transaction.bankAccountType,
                last4: transaction.bankAccountLast4,
                bank_name: transaction.bankAccountName,
              },
              type: transaction.bankAccountType
                ? StripePaymentTypes.US_BANK_ACCOUNT
                : StripePaymentTypes.CARD,
            }}
          />
        )}
      </div>
      <div className="flex items-center sm:justify-start justify-between">
        <StripeTransactionStatus transaction={transaction} />
        <div className="text-sm text-gray-600 sm:px-6 pr-0">
          {format(new Date(transaction.transactionDate), 'MM/dd/yyyy')}
        </div>
        <StripeTransactionAmount transaction={transaction} />
        {!transaction.isPaymentFromTai ? (
          <RefundButton
            transaction={transaction}
            overpaidAmount={overpaidAmount}
            mutateShipmentPayments={mutateShipmentPayments}
          />
        ) : (
          ''
        )}
      </div>
    </div>
  );
};

const StripeTransactionAmount = ({ transaction }) => {
  return (
    <div
      className={cn(
        'flex text-sm font-normal',
        !!transaction.totalRefunded ? 'text-blue-light-700' : 'text-success-600',
      )}
    >
      <Amount
        amount={transaction.totalRefunded || transaction.totalAmount}
        paddingAfterSuffix
        coinsClassName="tabular-nums tracking-tight"
      />
    </div>
  );
};

const StripeTransactionStatus = ({ transaction }: { transaction: ShipmentTransaction }) => {
  if (!!transaction.totalRefunded) {
    return (
      <div>
        <div className="flex sm:pl-6 pl-0">
          <div className="text-xs flex items-center gap-1 bg-blue-light-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
            <Check className="w-3 h-3 text-blue-light-700" />
            <span className="text-blue-light-700 font-medium">
              {transaction.status === StripeTransactionStatuses.PendingRefund
                ? shipmentPaymentStatuses.pending_refund
                : shipmentPaymentStatuses.refunded}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (transaction.status === StripeTransactionStatuses.Failed) {
    return (
      <div>
        <div className="flex sm:pl-6 pl-0">
          <div className="text-xs flex items-center gap-1 bg-error-100 h-[22px] pl-1.5 pr-2 rounded-[16px] border border-error-300">
            <X className="w-3 h-3 text-error-600" />
            <span className="text-error-600 font-medium capitalize">
              {StripeTransactionStatuses.Failed}
            </span>
          </div>
        </div>
      </div>
    );
  }
  if (transaction.bankAccountType && transaction.status === StripeTransactionStatuses.Pending) {
    return (
      <div>
        <div className="flex sm:pl-6 pl-0">
          <div className="text-xs flex items-center gap-1 bg-success-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
            <TimerIcon className="w-3 h-3 text-orange-600" />
            <span className="text-orange-600 font-medium capitalize">
              {StripeTransactionStatuses.Pending}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex sm:pl-6 pl-0">
        <div className="text-xs flex items-center gap-1 bg-success-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
          <Check className="w-3 h-3 text-success-700" />
          <span className="text-success-700 font-medium">{shipmentPaymentStatuses.paid}</span>
        </div>
      </div>
    </div>
  );
};
const DwollaTransaction = ({
  transaction,
  shipmentStatus,
}: {
  transaction: ShipmentTransaction;
  shipmentStatus: string;
}) => {
  return (
    <>
      <div
        className="flex justify-between py-4 border-b border-b-gray-200 last:border-none sm:flex-row flex-col gap-2 sm:gap-0"
        key={transaction.lastFour}
      >
        <div className="flex flex-col gap-1">
          {transaction.isPaymentFromTai ? (
            <div className="flex gap-3 items-center">
              <Landmark className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-900 font-medium">{transaction.method}</span>
            </div>
          ) : (
            <DwollaPaymentData
              className="p-0 "
              paymentData={{
                accountNumber: transaction.dwollaBankAccNum,
                bankLogoUrl: transaction.dwollaBankUrl,
                bankName: transaction.dwollaBankName,
                type: transaction.dwollaBankType,
                status: transaction.status || '',
              }}
            />
          )}
        </div>
        <div className="flex items-center sm:justify-start justify-between">
          <div>
            {!!transaction.totalRefunded === false && (
              <div className="flex sm:pl-6 pl-0">
                <DwollaPaymentStatus status={transaction.status as string} />
              </div>
            )}

            {transaction.totalRefunded === transaction.totalAmount && (
              <div className="flex sm:pl-6 pl-0">
                <div className="text-xs flex items-center gap-1 bg-success-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
                  <Check className="w-3 h-3 text-success-700" />
                  <span className="text-success-700 font-medium">
                    {shipmentPaymentStatuses.refunded}
                  </span>
                </div>
              </div>
            )}
          </div>
          <div className="text-sm text-gray-600 sm:px-6 pr-0">
            {format(new Date(transaction.transactionDate), 'MM/dd/yyyy')}
          </div>
          <div className="flex text-sm text-success-600 font-normal">
            <Amount
              amount={transaction.totalAmount}
              paddingAfterSuffix
              coinsClassName="tabular-nums tracking-tight"
            />
          </div>
        </div>
      </div>
    </>
  );
};
const TaiTransaction = ({ transaction, shipmentStatus }) => {
  return (
    <div
      className="flex justify-between py-4 border-b border-b-gray-200 last:border-none sm:flex-row flex-col gap-2 sm:gap-0"
      key={transaction.lastFour}
    >
      <div className="flex flex-col gap-1 min-h-10 justify-center">
        <div className="flex gap-3 items-center">
          <Landmark className="w-6 h-6 text-gray-400" />
          <span className="text-sm text-gray-900 font-medium">{transaction.method}</span>
        </div>
      </div>
      <div className="flex items-center sm:justify-start justify-between">
        <div>
          {!!transaction.totalRefunded === false && (
            <div className="flex sm:pl-6 pl-0">
              <div className="text-xs flex items-center gap-1 bg-success-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
                <Check className="w-3 h-3 text-success-700" />
                <span className="text-success-700 font-medium">{shipmentPaymentStatuses.paid}</span>
              </div>
            </div>
          )}

          {transaction.totalRefunded === transaction.totalAmount && (
            <div className="flex sm:pl-6 pl-0">
              <div className="text-xs flex items-center gap-1 bg-success-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
                <Check className="w-3 h-3 text-success-700" />
                <span className="text-success-700 font-medium">
                  {shipmentPaymentStatuses.refunded}
                </span>
              </div>
            </div>
          )}
        </div>
        <div className="text-sm text-gray-600 sm:px-6 pr-0">
          {format(new Date(transaction.transactionDate), 'MM/dd/yyyy')}
        </div>
        <div className="flex text-sm text-success-600 font-normal">
          <Amount
            amount={transaction.totalAmount}
            paddingAfterSuffix
            coinsClassName="tabular-nums tracking-tight"
          />
        </div>
      </div>
    </div>
  );
};

const DwollaPaymentStatus = ({ status }) => {
  return (
    <>
      {status === DWOLLA_PENDING_STATUS && (
        <div className="text-xs flex items-center gap-1 bg-orange-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
          <TimerIcon className="w-3 h-3 text-orange-600" />
          <span className="text-orange-600 font-medium capitalize">{DWOLLA_PENDING_STATUS}</span>
        </div>
      )}
      {status === DWOLLA_PROCESSED_STATUS && (
        <div className="text-xs flex items-center gap-1 bg-success-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
          <Check className="w-3 h-3 text-success-700" />
          <span className="text-success-700 font-medium">{shipmentPaymentStatuses.paid}</span>
        </div>
      )}
      {status === DWOLLA_CANCELLED_STATUS && (
        <div className="text-xs flex items-center gap-1 bg-text-orange-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
          <span className="text-orange-600 font-medium capitalize">{DWOLLA_CANCELLED_STATUS}</span>
        </div>
      )}
      {status === DWOLLA_FAILED_STATUS && (
        <div className="text-xs flex items-center gap-1 bg-text-red-50 h-[22px] pl-1.5 pr-2 rounded-[16px]">
          <span className="text-red-600 font-medium capitalize">{DWOLLA_FAILED_STATUS}</span>
        </div>
      )}
    </>
  );
};
