import { cn } from '@/lib/utils';

interface QuotesBlockSlotProps {
  children: React.ReactNode;
  className?: string;
}
export const QuotesBlockSlot = ({ children, className }: QuotesBlockSlotProps) => {
  return (
    <div className={cn('border border-gray-300 bg-white rounded-xl mb-6 shadow-sm', className)}>
      {children}
    </div>
  );
};

export const QuotesBlockHeader = ({ children, className }: QuotesBlockSlotProps) => {
  return (
    <div className={cn('py-5 px-6 relative', className)}>
      <div className="absolute bottom-0 left-0 h-[1px] w-full bg-gray-200"></div>
      {children}
    </div>
  );
};
export const QuotesBlockMain = ({ children, className }: QuotesBlockSlotProps) => {
  return (
    <div className={cn('p-6 pt-5 relative flex justify-between flex-col sm:flex-row', className)}>
      {children}
    </div>
  );
};
export const QuotesGrid = ({ children, className }: QuotesBlockSlotProps) => {
  return (
    <div
      className={cn(
        'grid lg:grid-cols-[1fr_369px] grid-cols-1 gap-6 relative h-full mt-8',
        className,
      )}
    >
      {children}
    </div>
  );
};
export const QuotesGridContent = ({ children, className }: QuotesBlockSlotProps) => {
  return <div className={cn('relative', className)}>{children}</div>;
};
