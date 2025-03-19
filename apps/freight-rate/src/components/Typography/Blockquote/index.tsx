import { ReactNode } from 'react';

export const Blockquote = ({ children }: { children: ReactNode }) => {
  return (
    <div className="py-4 pl-6 relative flex justify-center flex-col">
      <div className="absolute top-0 left-0 w-1 h-full bg-freight-rate-primary-600"></div>
      {children}
    </div>
  );
};
