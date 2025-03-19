import { Label } from '@/components/Shared/Label';
import { cn } from '@/lib/utils';

export const FormGroup = ({
  children,
  label,
  className,
}: {
  children: React.ReactNode;
  label?: string;
  className?: string;
}) => {
  return (
    <div className="w-full">
      {label ? <Label className={'mb-2 block'}>{label}</Label> : null}

      <div className={cn('grid', className)}>{children}</div>
    </div>
  );
};
