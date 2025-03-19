import { Button } from '@/components/Shared/Button';
import { useState } from 'react';
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from '@/components/Shared/Tooltip';
import { cn } from '@/lib/utils';

export const RemovePaymentMethod = ({ paymentMethod, setDeleteModalState, setInitialValues }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip open={showTooltip}>
        <TooltipTrigger
          asChild
          className="cursor-pointer"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <Button
            variant="link-secondary"
            className="p-0 group/pm h-auto"
            onClick={() => {
              setShowTooltip(false);
              setDeleteModalState(true);
              setInitialValues(paymentMethod);
            }}
          >
            <div className="text-gray-600 group-hover/pm:text-gray-900">Delete</div>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className={cn('bg-gray-900 text-white')}>
          <div className=" bg-gray-900 text-white text-xs">
            <div className="font-semibold">Delete payment method</div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
