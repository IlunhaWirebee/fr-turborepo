import { Paragraph } from '@/components/Typography/Paragraph';
import { Button } from '@/components/Shared/Button';
import { CreditCard } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { cn } from '@/lib/utils';
import { UserPaymentTerms } from '@/server/db/schema';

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
  if (paymentTerms && paymentTerms !== UserPaymentTerms.PREPAID && user?.isAdminUser === 'true') {
    return (
      <Button variant="link-secondary" onClick={setAddModalState}>
        Add new payment method
      </Button>
    );
  }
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
        <HeadingH4 className="text-center">Your payment method is blank</HeadingH4>
        <div>
          {user?.isAdminUser === 'true' ? (
            <>
              {' '}
              <Paragraph className="text-center text-sm">
                Your payment methods encompass all the options you've used for transactions.
              </Paragraph>
              <Paragraph className="text-center text-sm">
                You can designate preferred methods or set defaults for convenient and secure
                payments.
              </Paragraph>
            </>
          ) : (
            <>
              <Paragraph className="text-center text-sm">
                Oops! It seems there are no payment methods currently set up for your company.
              </Paragraph>
              <Paragraph className="text-center text-sm">
                To proceed with your payment, kindly reach out to your company's administrator to
                add payment methods.
              </Paragraph>
            </>
          )}
        </div>
      </div>
      {user?.isAdminUser === 'true' && (
        <Button variant="link-secondary" onClick={setAddModalState}>
          Add new payment method
        </Button>
      )}
    </div>
  );
};
