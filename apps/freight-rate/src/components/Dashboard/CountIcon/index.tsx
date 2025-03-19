import { cn } from '@/lib/utils';

export const CountIcon = ({ count, className }: { count: number; className?: string }) => {
  return (
    <span
      className={cn(
        'w-[22px] h-[22px] text-white bg-golden-500 rounded-full text-xs font-semibold whitespace-pre flex items-center justify-center ml-2',
        className,
      )}
    >
      {count}
    </span>
  );
};
