import { cn } from '@/lib/utils';
import { Container } from '../Container';

export const HorizontalLineWithContainer = () => {
  return (
    <Container>
      <HorizontalLine />
    </Container>
  );
};

export const HorizontalLine = ({ className }: { className?: string }) => {
  return <div className={cn('w-full h-px bg-gray-200', className)}></div>;
};
