import { Button } from '@/components/Shared/Button';
import { useGetDwollaUnNotifiedCustomer } from '@/hooks/usePayments';
import { useCallback, useEffect, useState } from 'react';
import { Modal } from '@/components/Shared/Modal';
import { Info } from 'lucide-react';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { ApiService } from '@/lib/services';

export const DwollaNoAvailableModal = () => {
  const { data, isLoading } = useGetDwollaUnNotifiedCustomer();

  useEffect(() => {
    if (isLoading || !data) {
      return;
    }
    if (data?.dwollaCustomerId) {
      setDwollaNotAvailableModalState(true);
    }
  }, [data, isLoading]);

  const [dwollaNotAvailableModalState, setDwollaNotAvailableModalState] = useState(false);

  const handleClose = useCallback(() => {
    setDwollaNotAvailableModalState(false);

    if (!data?.dwollaCustomerId) {
      return;
    }
    ApiService.post('/api/v2/post/payments/dwolla/customerNotifiedAboutStoppingDwolla', {
      dwollaCustomerId: data.dwollaCustomerId,
    });
  }, [setDwollaNotAvailableModalState, data]);
  return (
    <Modal
      className="w-[500px]"
      modalState={dwollaNotAvailableModalState}
      onCloseModal={handleClose}
    >
      <div className="flex flex-col gap-4">
        <div className="w-12 h-12  bg-warning-100 rounded-[28px] border-8 border-warning-50 justify-center items-center inline-flex">
          <Info className="w-6 h-6 relative flex-col justify-start items-start flex text-warning-600" />
        </div>
        <div className="flex flex-col gap-1">
          <HeadingH4>Dwolla ACH payments are no longer available.</HeadingH4>
          <Paragraph className="text-sm">
            To continue paying via ACH, please add your bank account using our new payment provider,
            Stripe. Any pending Dwolla ACH payments will be processed as usual.
          </Paragraph>
        </div>
      </div>

      <div className="w-full mt-8">
        <Button variant={'tertiary'} className="w-full" type="submit" onClick={handleClose}>
          Ok
        </Button>
      </div>
    </Modal>
  );
};
