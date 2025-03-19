import * as React from 'react';

import { cn } from '@/lib/utils';

export const Container = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('container max-w-[1280px] sm:px-8 px-4', className)} {...props} />
  ),
);
