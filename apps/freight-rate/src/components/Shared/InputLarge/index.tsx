import { cn } from '@/lib/utils';
import { Input } from '../Input';

export function InputLarge({ ...props }) {
  return (
    <Input
      {...props}
      inputClassName={cn(
        'h-11 py-2.5 px-3.5 text-base placeholder:text-base',
        props.inputClassName,
      )}
    />
  );
}
