import { Loading } from '@/components/Shared/Icons';
import { ReactNode } from 'react';

export const FullScreenLoading = () => (
  <LayoutFullScreen>
    <div className="w-screen h-screen flex items-center justify-center relative">
      <div>
        <div className="relative w-36 h-36 mx-auto flex items-center justify-center mb-14">
          <Loading className="animate-spin absolute w-36 h-36 inset-0" />
        </div>
        <p className="text-center text-3xl font-bold text-gray-900">Loading, please wait...</p>
      </div>
    </div>
  </LayoutFullScreen>
);

export const LayoutFullScreen = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex min-h-screen h-full w-full overflow-hidden bg-gray-100 relative justify-center items-center">
      {children}
    </div>
  );
};
