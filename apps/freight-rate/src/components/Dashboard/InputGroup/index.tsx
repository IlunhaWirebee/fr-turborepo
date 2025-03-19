import { cn } from '@/lib/utils';

export const InputGroup = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex justify-between max-w-[824px] flex-col lg:flex-row gap-6">{children}</div>
  );
};

export const InputGroupLabel = ({
  children,
  className,
  hideLabelInMobile = true,
}: {
  children: React.ReactNode;
  className?: string;
  hideLabelInMobile?: boolean;
}) => {
  return (
    <div
      className={cn(
        'text-gray-700 text-sm font-medium',
        hideLabelInMobile ? 'hidden lg:block' : '',
        className,
      )}
    >
      {children}
    </div>
  );
};
export const InputGroupBody = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return <div className={cn('flex-1 max-w-[512px]', className)}>{children}</div>;
};
