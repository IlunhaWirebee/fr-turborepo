import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
export const PricingNotes = ({ quoteRateData, windowSize, descriptionMaxLength = 105 }) => {
  return (
    <div>
      <div className="text-black mb-1 font-semibold text-xs">Pricing Notes:</div>
      {quoteRateData?.pricingInstructions ? (
        <>
          {quoteRateData?.pricingInstructions?.length > descriptionMaxLength ? (
            <TooltipProvider delayDuration={0}>
              <Tooltip>
                <TooltipTrigger asChild className="cursor-pointer">
                  <p className="text-gray-500 text-xs leading-[18px]">
                    {quoteRateData.pricingInstructions.substring(0, descriptionMaxLength) + '...'}
                  </p>
                </TooltipTrigger>
                <TooltipContent
                  side={
                    windowSize?.innerWidth && windowSize?.innerWidth < 1024 ? 'bottom' : 'right'
                  }
                  className=" bg-gray-900 text-white"
                >
                  <div className="md:max-w-[615px] max-w-[80vw] bg-gray-900 text-white text-xs">
                    <div className="font-semibold">Pricing Notes:</div>
                    <div className="font-medium">{quoteRateData.pricingInstructions}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <p className="text-gray-500 break-words leading-[18px] text-xs">
              {quoteRateData.pricingInstructions}s
            </p>
          )}
        </>
      ) : (
        <p className="text-gray-500 break-words leading-[18px] text-xs">
          There are no comments from the carrier.
        </p>
      )}
    </div>
  );
};
