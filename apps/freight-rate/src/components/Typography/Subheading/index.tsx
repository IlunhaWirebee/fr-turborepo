import { HeadingProps } from '@/@types/main';
import { cn } from '@/lib/utils';

interface SubheadingProps extends HeadingProps {
  center?: boolean;
}

export const Subheading = ({ children, className, center }: SubheadingProps) => {
  return (
    <>
      <div className={cn('justify-start items-start gap-2 flex', className)}>
        {!center && (
          <div className="text-freight-rate-primary-700 text-base font-semibold leading-normal">
            —
          </div>
        )}
        <div className="text-freight-rate-primary-700 text-base font-semibold leading-normal">
          {children}
        </div>
      </div>
    </>
  );
};
