import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const Section = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <section ref={ref} className={cn('w-full sm:py-24 py-16', className)} {...props} />
  ),
);
Section.displayName = 'Section';

export { Section };
