import { cn } from '@/lib/utils';

export const ShipmentType = ({
  shipmentType,
  className,
}: {
  shipmentType: string;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        'h-[22px] px-2 py-0.5 mix-blend-multiply bg-freight-rate-primary-600 rounded-2xl justify-center items-center flex',
        className,
      )}
    >
      <div className="text-center text-white text-xs font-medium leading-[18px]">
        {shipmentType}
      </div>
    </div>
  );
};
