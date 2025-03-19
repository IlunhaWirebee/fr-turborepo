import { cn } from '@/lib/utils';

export const PaymentsListSkeleton = ({
  items,
  user,
  className,
}: {
  items: any[];
  user: any;
  className?: string;
}) => {
  return (
    <div className="w-full">
      <div className={cn('grid gap-5 sm:grid-cols-2', className)}>
        {items.map((_, index) => {
          return (
            <div
              className="w-full h-auto p-4 bg-white rounded-xl border border-gray-200 justify-start items-center gap-1 inline-flex"
              key={index}
            >
              <div className="grow shrink basis-0 h-10 justify-start items-start gap-3 flex">
                <div className="w-11 h-8 relative border border-gray-100 bg-gray-200 animate-pulse rounded-md"></div>
                <div className="grow shrink basis-0 h-10 justify-start items-start gap-2 flex">
                  <div className="grow shrink basis-0 flex-col justify-start items-start inline-flex gap-0.5">
                    <div className="w-40 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                    <div className="w-24 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                  {user?.isAdminUser === 'true' && (
                    <div className="justify-start items-center gap-3 flex h-full">
                      <div className=" justify-center items-center gap-2 flex bg-gray-200 animate-pulse rounded-md">
                        <div className="w-10 h-5 relative "></div>
                      </div>
                      <div className=" justify-center items-center gap-2 flex bg-gray-200 animate-pulse rounded-md">
                        <div className="w-20 h-5 relative"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
