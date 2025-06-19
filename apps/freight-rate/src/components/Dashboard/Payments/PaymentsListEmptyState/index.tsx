import { Button } from '@/components/Shared/Button';
import { CreditCard } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { cn } from '@/lib/utils';

export const PaymentsListEmptyState = ({
  setAddModalState,
  user,
  showBorder = true,
  paymentTerms,
}: {
  setAddModalState: () => void;
  user?: { isAdminUser: string };
  showBorder?: boolean;
  paymentTerms?: string;
}) => {
  return (
    <div
      className={cn(
        'w-full flex flex-col items-center justify-center gap-3',
        showBorder ? 'border rounded-xl border-gray-200 bg-white p-6' : '',
      )}
    >
      <div
        className={`w-11 h-11 bg-gray-100 rounded-full border-[7px] border-gray-50 justify-center items-center inline-flex mx-auto`}
      >
        <CreditCard className="w-5 h-5 " />
      </div>
      <div className="flex flex-col justify-center gap-1">
        <HeadingH4 className="text-center">No payment methods added yet</HeadingH4>
      </div>

      <Button variant="link-secondary" onClick={setAddModalState}>
        Add new payment method
      </Button>
    </div>
  );
};
