'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import * as React from 'react';

import { SelectProps } from '@radix-ui/react-select';
import { Field } from 'formik';
import { cn } from '@/lib/utils';
import { Label } from '../Label';

const SelectRoot = SelectPrimitive.Root;

const SelectGroup = SelectPrimitive.Group;

const SelectValue = SelectPrimitive.SelectValue;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      'flex h-10 text-gray-500 w-full items-center justify-between rounded-md border border-input focus:border-input-focus bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-4 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 shadow-sm',
      className,
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        'relative z-50 min-w-[8rem] rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80 max-h-56',
        position === 'popper' && 'translate-y-1',
        className,
      )}
      position={position}
      {...props}
    >
      <SelectPrimitive.Viewport
        className={cn(
          'p-1',
          position === 'popper' &&
            'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]',
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('py-1.5 pl-8 pr-2 text-sm font-semibold', className)}
    {...props}
  />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      'relative flex w-full cursor-default select-none items-center rounded-sm px-[8px] py-[10px] text-sm outline-none focus:bg-gray-50 text-gray-900 focus:text-gray-900 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  >
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>

    <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center text-primary-500">
      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-muted', className)}
    {...props}
  />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

interface DefaultProps {
  name: string;
  inline?: boolean;
  label?: string;
  labelClassName?: string;
  placeholder?: string;
  values: any;
}

export interface SelectProp extends React.FC<SelectProps>, DefaultProps {}

const Select = ({
  name,
  inline,
  label,
  labelInsideItemText,
  labelClassName,
  placeholder,
  values,
  touched,
  onChange,
  value,
  error,
  containerClassName,
  cutLongSelectedNames,
  selectContentClassName,
  selectValueClassName = '',
  onOpenChange,
  ...props
}: any) => {
  return (
    <div className={cn(inline ? 'grid grid-cols-4 items-center gap-4' : '', containerClassName)}>
      {label ? (
        <Label htmlFor={name} className={cn(inline ? 'text-right' : 'mb-2 block', labelClassName)}>
          {label}
        </Label>
      ) : null}

      <SelectRoot
        name={name}
        onValueChange={(value) => {
          onChange?.(name, value);
        }}
        onOpenChange={onOpenChange}
        {...props}
        value={value}
      >
        <SelectTrigger className={cn(props.className, Boolean(error) && 'border-red-500')}>
          <div className={cn(value ? selectValueClassName : '')}>
            {labelInsideItemText ? (
              <SelectValue placeholder={placeholder}>
                <span className="text-gray-600">{labelInsideItemText} </span>
                <span>{value}</span>
              </SelectValue>
            ) : cutLongSelectedNames ? (
              <SelectValue placeholder={placeholder}>
                <span className="hidden lg:block">
                  {value &&
                    (values.find((item) => item.value === value)['label'].length > 22
                      ? `${values.find((item) => item.value === value)['label'].slice(0, 22)}...`
                      : values.find((item) => item.value === value)['label'])}
                </span>
                <span className="lg:hidden">
                  {value && values.find((item) => item.value === value)['label']}
                </span>
              </SelectValue>
            ) : (
              <SelectValue placeholder={placeholder} />
            )}
          </div>
        </SelectTrigger>
        <SelectContent className={selectContentClassName}>
          <SelectGroup>
            {values.map(({ value, label, disabled }, index) => (
              <SelectItem
                key={`${value}_${index}`}
                value={value}
                disabled={disabled}
                className={disabled ? 'bg-gray-300' : ''}
              >
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </SelectRoot>
      {Boolean(error) && touched && <p className="text-error-500 text-sm">{error}</p>}
    </div>
  );
};

const FormSelect = ({ name, onChange, ...props }: any) => {
  return (
    <Field name={name}>
      {({ field, form: { touched, errors, setFieldValue }, meta }) => {
        return (
          <Select
            onChange={(name, value) => {
              setFieldValue(name, value);
              onChange?.(name, value);
            }}
            name={name}
            value={field.value}
            error={meta.touched && meta.error}
            touched={touched}
            {...props}
          />
        );
      }}
    </Field>
  );
};

export {
  Select,
  FormSelect,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
};
