import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';

export const TooltipRowProvider = ({
  string = '',
  maxLength,
}: {
  string: string;
  maxLength: number;
}) => {
  return (
    <div className="text-sm text-gray-900 font-medium">
      {string?.length > maxLength ? (
        <>
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild className="cursor-pointer">
                <div className="">{`${string.slice(0, maxLength)}...`}</div>
              </TooltipTrigger>
              <TooltipContent side="top" className={'px-3 py-2 rounded-[10px]'}>
                <span className="whitespace-pre text-sm text-gray-900 font-medium">{string}</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </>
      ) : (
        <>{string}</>
      )}
    </div>
  );
};
