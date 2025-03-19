import { HorizontalLine } from '@/components/Shared/HorizontalLine';

export const ShipmentContentSkeleton = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between gap-4 flex-col sm:flex-row">
        <div className="flex flex-col gap-1 w-full">
          <div className="flex gap-2 ">
            <div className="w-[117px] h-5 bg-gray-200 animate-pulse rounded-md"></div>
            <div className="w-[90px] h-5 bg-gray-200 animate-pulse rounded-md"></div>
            <div className="w-[55px] h-5 bg-gray-200 animate-pulse rounded-md"></div>
          </div>
          <div className="w-[100px] h-5 bg-gray-200 animate-pulse rounded-md"></div>

          <div className="flex gap-1">
            <div className="w-[90px] h-5 bg-gray-200 animate-pulse rounded-md"></div>
            <div className="w-[80px] h-5 bg-gray-200 animate-pulse rounded-md"></div>
          </div>
          <div className="flex gap-1">
            <div className="w-[74px] h-5 bg-gray-200 animate-pulse rounded-md"></div>
            <div className="w-[56px] h-5 bg-gray-200 animate-pulse rounded-md"></div>
          </div>
        </div>
        <div>
          <div className="w-[150px] h-14 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
      </div>
      <div className="w-full h-[136px] bg-gray-200 animate-pulse rounded-md"></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <div className="w-20 h-8 bg-gray-200 animate-pulse rounded-md mb-2"></div>
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div>
          <div className="w-20 h-8 bg-gray-200 animate-pulse rounded-md mb-2"></div>
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
      </div>
      <HorizontalLine />
      <div className="grid gap-2">
        <div className="flex justify-between gap-4">
          <div className="w-10 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-5 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-6 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-14 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-8 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-20 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-6 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-6 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-6 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-32 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-6 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
        <div className="flex justify-between gap-4">
          <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
          <div className="w-6 h-5 bg-gray-200 animate-pulse rounded-md"></div>
        </div>
      </div>
    </div>
  );
};
