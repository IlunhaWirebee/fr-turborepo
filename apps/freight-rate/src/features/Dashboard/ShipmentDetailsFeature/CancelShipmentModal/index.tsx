import { Button } from '@/components/Shared/Button';
import { MinusCircle } from 'lucide-react';
import { Form, Formik } from 'formik';
import { Modal } from '@/components/Shared/Modal';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Input } from '@/components/Shared/Input';
import * as Yup from 'yup';
import { ApiService } from '@/lib/services';
import { useSetRecoilState } from 'recoil';
import { alertState } from '@/states';
import { mutate, useSWRConfig } from 'swr';
import { ShipmentDetails } from '@/@types/Shipments';

export const CancelShipmentModal = ({
  setCancelShipmentModal,
  cancelShipmentModal,
  shipmentDetails,
}: {
  setCancelShipmentModal: (value: boolean) => void;
  cancelShipmentModal: boolean;
  shipmentDetails: ShipmentDetails;
}) => {
  const setAlertState = useSetRecoilState(alertState);
  const { cache } = useSWRConfig();
  const shipmentHavePaidTransactions = shipmentDetails?.transactions?.length > 0;
  return (
    <Modal
      modalState={cancelShipmentModal}
      onCloseModal={() => setCancelShipmentModal(false)}
      className="p-6 items-start md:w-[400px] max-w-[400px] w-[90vw] min-w-[330px]"
      closeIconClassName="top-[26px] right-[26px] w-6 h-6"
    >
      <Formik
        initialValues={{
          shipmentId: shipmentDetails.shipmentId,
          reason: '',
          havePaidTransactions: shipmentHavePaidTransactions,
        }}
        validationSchema={Yup.object({
          reason: Yup.string().max(256, 'Reason too long').required('Required'),
          havePaidTransactions: Yup.boolean(),
        })}
        onSubmit={async (values) => {
          try {
            await ApiService.post('/api/v2/post/sendCancellationShipment', values);
            setCancelShipmentModal(false);
            setAlertState({ show: true, text: 'Cancellation request sent.' });

            cache.delete(`/api/v2/get/getAllShipmentDetails/${values.shipmentId}`);
            cache.delete(`/api/v2/get/getShipmentPaymentsDetails/${values.shipmentId}`);
            cache.delete(`/api/v2/get/getShipments`);

            mutate(`/api/v2/get/getAllShipmentDetails/${values.shipmentId}`);
            mutate(`/api/v2/get/getShipmentPaymentsDetails/${values.shipmentId}`);
            mutate(`/api/v2/get/getShipments`);

            scrollTo(0, 0);
          } catch (error) {
            console.error('error', error);
            setAlertState({ show: true, text: 'Error while sending cancellation request.' });
          }
        }}
      >
        {({ isSubmitting, values }) => {
          return (
            <Form>
              <div className="flex flex-col gap-4 pb-5">
                <div className="w-12 h-12  bg-red-100 rounded-[28px] border-8 border-red-50 justify-center items-center inline-flex">
                  <MinusCircle className="w-6 h-6 relative flex-col justify-start items-start flex text-error-600" />
                </div>
                <div className="flex flex-col gap-1">
                  <HeadingH4>Confirm shipment cancellation</HeadingH4>
                  <Paragraph className="text-sm">
                    Are you sure you want to cancel this shipment? Please confirm your decision and
                    provide a reason for the cancellation below.
                  </Paragraph>
                </div>
              </div>
              <div className="grid gap-3">
                <div className="flex gap-2 text-sm text-gray-900 font-medium">
                  <div className="font-normal">Shipment ID:</div>
                  <div>{values.shipmentId}</div>
                </div>
                <Input
                  name="reason"
                  placeholder="Comment (reason)"
                  inputClassName="mb-0 pr-6"
                  className="mb-0"
                />
              </div>

              <div className="w-full mt-8 flex justify-between gap-3">
                <Button
                  variant={'tertiary-gray'}
                  className="w-full"
                  onClick={() => {
                    setCancelShipmentModal(false);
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
                  Send
                </Button>
              </div>
            </Form>
          );
        }}
      </Formik>
    </Modal>
  );
};
