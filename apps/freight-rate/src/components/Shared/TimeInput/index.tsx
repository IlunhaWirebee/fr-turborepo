import { cn } from '@/lib/utils';
import { useField, useFormikContext } from 'formik';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export const TimeInput = ({
  name,
  label,
  className,
}: {
  name: string;
  label: string;
  className?: string;
}) => {
  const defaultDate = new Date();
  defaultDate.setHours(8);
  defaultDate.setMinutes(0);
  defaultDate.setSeconds(0);
  defaultDate.setMilliseconds(0);

  const [field, meta]: Array<any> = useField(name ?? '');
  const { setFieldValue } = useFormikContext();
  const [startDate, setStartDate] = useState(field?.value || defaultDate);

  function onClickHandler(e) {
    if (e.target.value === '+') {
      const value = new Date(startDate.setMinutes(startDate.getMinutes() + 30));
      setStartDate(value);
      setFieldValue(name, value);
    } else {
      const value = new Date(startDate.setMinutes(startDate.getMinutes() - 30));
      setStartDate(value);
      setFieldValue(name, value);
    }
  }

  return (
    <div>
      <div className={cn('relative', className)}>
        <div className="absolute top-[7px] left-3 text-gray-600 text-base">{label}</div>
        <DatePicker
          name={name}
          selected={field.value || startDate}
          {...field}
          onChange={(date) => {
            setStartDate(date);
            setFieldValue(name, date);
          }}
          showTimeSelect
          showTimeSelectOnly
          timeIntervals={30}
          timeInputLabel="Time:"
          calendarClassName="!border-gray-300 shadow-sm"
          className={cn(
            ' px-3 py-2 pl-14 flex h-10 w-full text-gray-900 rounded-[8px] border focus-visible:border-gray-500 bg-transparent text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground shadow-sm',
            'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring',
            'disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500',
            meta.touched && meta.error ? 'border-input-error' : 'border-input',
            label === 'To' ? 'pl-10' : '',
          )}
          timeCaption="Time"
          dateFormat="hh:mm aa"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex flex-col">
          <button
            className="flex items-center h-2.5 overflow-hidden"
            onClick={(e) => onClickHandler(e)}
            type="button"
            value="+"
          >
            <ChevronUp className="w-5 h-5 text-gray-500 pointer-events-none" />
          </button>
          <button
            type="button"
            className="flex items-center h-2.5 overflow-hidden"
            onClick={(e) => onClickHandler(e)}
            value="-"
          >
            <ChevronDown className="w-5 h-5 text-gray-500 pointer-events-none" />
          </button>
        </div>
      </div>
      {meta.touched && meta.error ? (
        <>
          {/* whitespace-pre */}
          <div className={cn('mt-1 text-sm text-error-500 text-left')}>{meta.error}</div>
        </>
      ) : null}
    </div>
  );
};
