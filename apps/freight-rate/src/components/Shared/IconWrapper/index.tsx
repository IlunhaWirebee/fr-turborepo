export const IconWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex justify-center items-center bg-blue-50 w-9 h-9 rounded-full shrink-0">
    <div className="flex justify-center items-center bg-blue-100 w-7 h-7 rounded-full shrink-0 text-blue-600">
      {children}
    </div>
  </div>
);
