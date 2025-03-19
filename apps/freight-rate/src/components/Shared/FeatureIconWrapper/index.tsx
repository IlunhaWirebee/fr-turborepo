import { ReactNode } from 'react';

export const FeatureIconWrapper = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex items-center justify-center min-w-[48px] w-12 h-12 rounded-[10px] bg-golden-500">
      {children}
    </div>
  );
};
