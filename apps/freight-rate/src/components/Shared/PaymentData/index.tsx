import { Paragraph } from '@/components/Typography/Paragraph';
import { cn } from '@/lib/utils';
import {
  AmexIcon,
  Bank,
  DinersClubCardIcon,
  DiscoverCardIcon,
  JCBCardIcon,
  MasterCardIcon,
  UnionPayCardIcon,
  VisaIcon,
} from '@/components/Shared/Icons';
import { UNVERIFIED_FS } from '@/constants/dwolla';
import { StripePaymentTypes } from '@/@types/Payments';

const paymentIcons = {
  visa: VisaIcon,
  mastercard: MasterCardIcon,
  master: MasterCardIcon,
  amex: AmexIcon,
  american_express: AmexIcon,
  discover: DiscoverCardIcon,
  jcb: JCBCardIcon,
  diners: DinersClubCardIcon,
  unionpay: UnionPayCardIcon,
};

interface PaymentDataProps {
  paymentData: {
    card_type: string;
    card_last_four: string;
    card_exp: string;
    method?: string;
  };
  className?: string;
}
interface DwollaPaymentDataProps {
  paymentData: {
    accountNumber: string;
    bankLogoUrl: string;
    bankName: string;
    type?: string;
    status?: string;
  };
  isDwollaLimitReached?: boolean;
  className?: string;
}

interface StripePaymentDataProps {
  paymentData: {
    card?: {
      brand: string;
      last4: string;
      exp_month: number;
      exp_year: number;
    };
    us_bank_account?: {
      account_type: string;
      last4: string;
      bank_name: string;
    };
    type: StripePaymentTypes;
  };
  className?: string;
}
export const PaymentData = ({ paymentData, className }: PaymentDataProps) => {
  return (
    <div className={cn('py-4 px-6 flex gap-3 h-auto items-center', className)}>
      <PaymentIcon type={paymentData.card_type} />
      <div>
        <Paragraph className="text-sm text-gray-900 font-medium">
          <span className="inline ">**** **** ****</span> {paymentData.card_last_four}
        </Paragraph>
        <Paragraph className="text-sm">
          {paymentData.card_exp.substring(0, 2)}/{paymentData.card_exp.substring(2, 6)}
        </Paragraph>
      </div>
    </div>
  );
};
export const StripePaymentData = ({ paymentData, className }: StripePaymentDataProps) => {
  if (!paymentData) {
    return null;
  }
  if (paymentData.type === StripePaymentTypes.CARD && paymentData.card) {
    return (
      <div className={cn('py-4 px-6 flex gap-3 h-auto items-center', className)}>
        <PaymentIcon type={paymentData.card.brand} />
        <div>
          <Paragraph className="text-sm text-gray-900 font-medium">
            <span className="inline ">**** **** ****</span> {paymentData.card.last4}
          </Paragraph>
          <Paragraph className="text-sm">
            {paymentData.card.exp_month}/{paymentData.card.exp_year}
          </Paragraph>
        </div>
      </div>
    );
  }
  if (paymentData.type === StripePaymentTypes.US_BANK_ACCOUNT && paymentData.us_bank_account) {
    return (
      <div className={cn('py-4 px-6 flex gap-3 h-auto items-center', className)}>
        <Bank className="w-9 h-9 text-gray-700" />
        <div>
          <div>
            {' '}
            <Paragraph className="text-sm text-gray-900 font-medium flex gap-2">
              <span className="capitalize">{paymentData.us_bank_account.account_type}</span> ****{' '}
              {paymentData.us_bank_account.last4}{' '}
            </Paragraph>
          </div>

          <Paragraph className="text-sm">{paymentData.us_bank_account.bank_name}</Paragraph>
        </div>
      </div>
    );
  }
  return null;
};

export const PaymentIcon = ({ type, className }: { type: string; className?: string }) => {
  const Icon = type in paymentIcons ? paymentIcons[type] : VisaIcon;
  return <Icon className={cn('max-w-[45px] max-h-[32px] min-h-7 min-w-11', className)} />;
};

export const DwollaPaymentData = ({
  paymentData,
  isDwollaLimitReached,
  className,
}: DwollaPaymentDataProps) => {
  return (
    <div className={cn('py-4 px-6 flex gap-3 h-auto items-center', className)}>
      {paymentData.bankLogoUrl ? (
        <img src={paymentData.bankLogoUrl} alt={paymentData.bankName} width={45} height={45} />
      ) : (
        <Bank className="w-9 h-9 text-gray-700" />
      )}

      <div>
        <div>
          {' '}
          <Paragraph className="text-sm text-gray-900 font-medium flex gap-2">
            <span className="capitalize">{paymentData.type}</span> {paymentData.accountNumber}{' '}
            {paymentData.status === UNVERIFIED_FS && (
              <span className="text-error-600">[Awaiting deposit verification]</span>
            )}
            {isDwollaLimitReached && (
              <span className="text-error-600">[Weekly limit of $5000 exceeded]</span>
            )}
          </Paragraph>
        </div>

        <Paragraph className="text-sm">{paymentData.bankName}</Paragraph>
      </div>
    </div>
  );
};
