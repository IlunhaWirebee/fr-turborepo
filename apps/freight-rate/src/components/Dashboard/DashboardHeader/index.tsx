import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { ReactNode } from 'react';

export const DashboardHeaderMainSlot = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex flex-col gap-5 w-full">
      {children}
      <HorizontalLine />
    </div>
  );
};
export const DashboardHeaderLeftSlot = ({ children }: { children: ReactNode }) => {
  return <div className="flex flex-col gap-1">{children}</div>;
};

export const DashboardHeaderContentSlot = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex justify-between md:flex-row flex-col gap-4 md:gap-1 items-start">
      {children}
    </div>
  );
};
