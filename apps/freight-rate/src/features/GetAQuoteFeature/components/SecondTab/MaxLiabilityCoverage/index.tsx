import { Amount } from '@/components/Shared/Amount';

export const MaxLiabilityCoverage = ({ quoteRateData }) => {
  const showLiabilityCoverage = !!(
    quoteRateData.newLiabilityCoverage && quoteRateData.usedLiabilityCoverage
  );
  return (
    <div>
      <div className=" text-black text-xs mt-3">
        <div className="font-semibold">Max Liability Coverage</div>
        {showLiabilityCoverage ? (
          <>
            <div className="flex gap-1 font-medium leading-[18px]">
              <div className=" text-gray-500 font-normal">New:</div>
              <div className="">
                <Amount amount={quoteRateData.newLiabilityCoverage as number} />
              </div>
            </div>
            <div className="flex gap-1 font-medium leading-[18px]">
              <div className=" text-gray-500 font-normal">Used:</div>
              <div className="">
                <Amount amount={quoteRateData.usedLiabilityCoverage as number} />
              </div>
            </div>
          </>
        ) : (
          <p className="text-gray-500 break-words leading-[18px]">
            Please contact carrier for additional liability information
          </p>
        )}
      </div>
    </div>
  );
};
