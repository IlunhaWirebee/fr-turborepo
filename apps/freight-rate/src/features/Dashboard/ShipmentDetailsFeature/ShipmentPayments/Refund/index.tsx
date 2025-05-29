import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { Alert } from '@/components/Shared/Alert';
import { Amount } from '@/components/Shared/Amount';
import { Button } from '@/components/Shared/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/Shared/DropdownMenu';
import { DotsVertical } from '@/components/Shared/Icons';
import { Input } from '@/components/Shared/Input';
import { Modal } from '@/components/Shared/Modal';
import { FormSelect } from '@/components/Shared/Select';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { fetcher } from '@/lib/fetcher';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { ApiService } from '@/lib/services';
import { ShipmentTransaction } from '@/server/db/schema';
import { alertState } from '@/states';
import { userState } from '@/states/user';
import { Form, Formik } from 'formik';
import { useCallback, useMemo, useState } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import useSWR from 'swr';
import * as Yup from 'yup';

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

export const RefundButton = ({
  transaction,
  overpaidAmount,
  mutateShipmentPayments,
}: {
  transaction: ShipmentTransaction;
  overpaidAmount: number;
  mutateShipmentPayments: () => void;
}) => {
  const { user } = useRecoilValue(userState);
  const [modalState, setModalState] = useState(false);

  if (user?.isGodUser !== 'true' || !overpaidAmount) {
    return null;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            disabled={!!transaction.totalRefunded || !!transaction.refundedTransactionInternalId}
            className="py-1 px-0.5 w-6 h-auto ml-3 border-none rounded-md hover:bg-gray-100"
            type="button"
          >
            <DotsVertical className="w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="z-[99]">
          <div>
            <DropdownMenuItem
              className="w-full"
              onClick={() => {
                setModalState(true);
              }}
            >
              Refund payment
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <MakeRefundModal
        transaction={transaction}
        overpaidAmount={overpaidAmount}
        setModalState={setModalState}
        modalState={modalState}
        mutateShipmentPayments={mutateShipmentPayments}
      />
    </>
  );
};

const MakeRefundModal = ({
  transaction,
  overpaidAmount,
  setModalState,
  modalState,
  mutateShipmentPayments,
}: {
  transaction: ShipmentTransaction;
  overpaidAmount: number;
  setModalState: (value: boolean) => void;
  modalState: boolean;
  mutateShipmentPayments: () => void;
}) => {
  const { makeRefund } = useCreateRefund({
    mutateShipmentPayments,
  });
  const prefilledAmount = useMemo(() => {
    if (overpaidAmount >= transaction.totalAmount) {
      return transaction.totalAmount;
    }
    return overpaidAmount;
  }, [transaction.totalAmount, overpaidAmount]);

  const reasonItems = [
    { value: 'duplicate', label: 'Duplicate' },
    { value: 'fraudulent', label: 'Fraudulent' },
    { value: 'requested_by_customer', label: 'Requested by customer' },
  ];

  return (
    <Modal
      modalState={modalState}
      className="p-6 items-start md:w-[400px] max-w-[400px] w-[90vw] min-w-[330px]"
      closeIconClassName="top-[26px] right-[26px] w-6 h-6"
      onCloseModal={() => {
        setModalState(false);
      }}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <HeadingH4>Refund payment</HeadingH4>
        </div>
      </div>
      <Formik
        initialValues={{
          amount: prefilledAmount,
          reason: reasonItems[2].value,
        }}
        validationSchema={Yup.object({
          amount: Yup.number()
            .max(transaction.totalAmount, `Refund cannot be more than $${transaction.totalAmount}.`)
            .required('Required'),
          reason: Yup.string().required('Required'),
        })}
        onSubmit={async (values) => {
          console.log('values', values);
          const { amount, reason } = values;

          await makeRefund(amount, transaction, reason);
          setModalState(false);
          setTimeout(() => {
            mutateShipmentPayments();
          }, 3000);
        }}
      >
        {({ isSubmitting, values }) => (
          <Form className="w-full flex flex-col gap-4 mt-6">
            <div className="mb-4 w-full">
              <Input name="amount" label="Refund amount" placeholder="$0.00" currencyMask />
              <FormSelect
                className=""
                name="reason"
                label="Reason"
                values={reasonItems}
                selectContentClassName="z-[101]"
              />
            </div>
            <div className="w-full flex justify-between gap-3">
              <Button
                variant={'tertiary-gray'}
                className="w-full"
                type="button"
                onClick={() => {
                  setModalState(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant={'tertiary'}
                className="w-full"
                type="submit"
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                Refund {values.amount ? <Amount amount={values.amount} /> : ''}
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

const useCreateRefund = ({ mutateShipmentPayments }: { mutateShipmentPayments: () => void }) => {
  const setAlertState = useSetRecoilState(alertState);
  const makeRefund = useCallback(
    async (amount: number, transaction: ShipmentTransaction, reason: string) => {
      try {
        await ApiService.post('/api/v2/post/payments/stripe/createRefund', {
          amount: roundToTwoDigitsAfterComma(amount),
          transaction,
          reason,
        });
        setAlertState({
          text: 'Refund was successfully created',
          show: true,
        });
        scrollTo(0, 0);

        mutateShipmentPayments();
        setTimeout(() => {
          mutateShipmentPayments();
        }, 3000);
      } catch (error) {
        console.error('Error making refund:', error);
      }
    },
    [setAlertState, mutateShipmentPayments],
  );
  return {
    makeRefund,
  };
};
