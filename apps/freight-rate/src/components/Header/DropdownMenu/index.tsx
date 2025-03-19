import { cn } from '@/lib/utils';
import { ReactNode, useState } from 'react';
import Link from 'next/link';

interface Option {
  label: string;
  href: string;
}

interface DropdownMenuProps {
  trigger: ReactNode;
  options: Option[];
  itemsWrapperClassName?: string;
  className?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  options,
  itemsWrapperClassName,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className={cn('relative inline-block text-left group', className)}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <div className="text-base">{trigger}</div>

      <div
        className={cn(
          'origin-top-center absolute right-1/2 translate-x-1/2 w-[161px] pt-3 pb-4 bg-white rounded-xl shadow border border-gray-200 flex-col justify-start items-start gap-2 inline-flex transition-opacity duration-400',
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible',
          itemsWrapperClassName,
        )}
      >
        <div
          className="w-full"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="options-menu"
        >
          {options.map((option, index) => (
            <Link
              key={index}
              href={option.href}
              className="block px-6 py-3 text-gray-900 text-base font-semibold hover:bg-gray-50"
              role="menuitem"
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
