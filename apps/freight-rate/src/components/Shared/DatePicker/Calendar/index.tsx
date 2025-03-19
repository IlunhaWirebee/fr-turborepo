'use client';

import { buttonVariants } from '@/components/Shared/Button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import { DayPicker } from 'react-day-picker';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  fromYear,
  toYear,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      captionLayout="dropdown-buttons"
      fromYear={fromYear}
      toYear={toYear}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'space-y-4',
        caption: 'flex justify-center pt-1 relative items-center',
        caption_label:
          fromYear && toYear
            ? 'flex items-center gap-2 whitespace-nowrap text-sm font-medium'
            : 'text-sm font-medium',
        caption_dropdowns: 'flex gap-3',
        dropdown:
          'appearance-none bg-transparent absolute top-0 left-0 right-0 bottom-0 w-full z-10 m-0 p-0 opacity-0',
        dropdown_year: 'relative',
        dropdown_month: 'relative',
        vhidden: 'hidden',
        nav: 'space-x-1 flex items-center',
        nav_button: cn(
          buttonVariants({ variant: 'ghost' }),
          'h-9 w-9 bg-transparent p-0 text-gray-500 flex items-center bg-transparent hover:bg-transparent hover:text-gray-500',
        ),
        nav_button_previous: 'absolute left-1',
        nav_button_next: 'absolute right-1',
        table: 'w-full border-collapse space-y-1',
        head_row: 'flex w-full',
        head_cell: 'text-muted-foreground rounded-md w-full font-normal text-[0.8rem]',
        row: 'flex w-full mt-2',
        // text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-full last:[&:has([aria-selected])]:rounded-r-full focus-within:relative focus-within:z-20
        cell: 'cell',
        day: cn(
          buttonVariants({ variant: 'ghost' }),
          'h-10 w-10 p-0 aria-selected:opacity-100 rounded-full text-gray-700 hover:bg-gray-50 items-center font-normal',
          props.components?.Day && 'items-start pt-[4px]',
        ),
        day_selected:
          'day-selected bg-warning-350 text-white hover:bg-warning-350/80 !font-medium rounded-[6px]',
        day_today: cn(
          'relative bg-gray-100 text-gray-700 !font-medium after:w-[5px] after:h-[5px] after:bg-warning-350 after:rounded-full after:absolute after:bottom-[6px] after:left-1/2 after:transform after:-translate-x-1/2 after:translate-y-1/2',
        ),
        day_outside:
          'day-outside text-muted-foreground [&:not(.day-selected)]:text-gray-500 font-normal',
        day_disabled: 'text-muted-foreground opacity-50',
        day_range_middle: 'aria-selected:bg-accent aria-selected:text-accent-foreground',
        day_hidden: 'invisible',
        ...classNames,
      }}
      components={{
        IconLeft: ({ ...props }) => <ChevronLeft className="h-5 w-5" />,
        IconRight: ({ ...props }) => <ChevronRight className="h-5 w-5" />,
      }}
      {...props}
    />
  );
}

Calendar.displayName = 'Calendar';

const DayMetaInfo = ({
  rates,
  date,
  isLoading,
}: {
  rates: { rate: number; date: string }[];
  date: Date;
  isLoading: boolean;
}) => {
  const rate = rates?.find((rate) => rate.date === format(date, 'yyyy-LL-dd'))?.rate;

  return (
    <div className="text-[10px] font-semibold bottom-[1px] left-0 right-0 text-center text-yellow-500 absolute z-0">
      {isLoading ? <span></span> : rate}
    </div>
  );
};

export { Calendar, DayMetaInfo };
