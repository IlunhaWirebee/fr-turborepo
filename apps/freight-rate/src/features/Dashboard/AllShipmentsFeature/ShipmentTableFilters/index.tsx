import { Button } from '@/components/Shared/Button';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/Shared/DatePicker/Popover';
import { Form, Formik, useFormikContext } from 'formik';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { CountIcon } from '@/components/Dashboard/CountIcon';
import { RadioBoxClassic } from '@/components/Shared/RadioBoxGroup';
import { FilterLines } from '@/components/Shared/Icons';

export const ShipmentTableFilters = ({
  initialShipmentsList,
  setColumnFilters,
  columnFilters,
  hideFilters,
  sumOfAllFilteredItems,
  columnSort,
  setColumnSort,
}) => {
  return (
    <Formik initialValues={{ sortBy: '', statuses: [] }} onSubmit={() => {}}>
      {({ values }) => {
        const uniqueStatuses = initialShipmentsList.reduce((acc, current) => {
          const x = acc.find((item) => item.status === current.status);
          if (!x) {
            return acc.concat([current]);
          } else {
            return acc;
          }
        }, []);

        const applyFilters = () => {
          setColumnFilters((prev) => {
            const filtered = prev.filter((item) => item.id !== 'status');
            return [
              ...filtered,
              {
                id: 'status',
                value: values.statuses,
              },
            ];
          });

          setColumnSort((prev) => {
            const sortValue = values.sortBy;
            if (!sortValue) {
              return prev;
            }
            if (sortValue === 'lowPrice') {
              return [
                {
                  id: 'totalSell',
                  desc: false,
                },
              ];
            }
            if (sortValue === 'highPrice') {
              return [
                {
                  id: 'totalSell',
                  desc: true,
                },
              ];
            }
            if (sortValue === 'oldest') {
              return [
                {
                  id: 'deliveryDate',
                  desc: false,
                },
              ];
            }
            if (sortValue === 'newest') {
              return [
                {
                  id: 'deliveryDate',
                  desc: true,
                },
              ];
            }
          });
        };

        return (
          <div className="flex gap-4">
            {!hideFilters && (
              <FilterStatuses
                statuses={uniqueStatuses.map((carrier) => carrier.status)}
                sumOfAllFilteredItems={sumOfAllFilteredItems}
                applyFilters={applyFilters}
                setColumnFilters={setColumnFilters}
                columnFilters={columnFilters}
              />
            )}
            <SortQuotes applyFilters={applyFilters} hideFilters={hideFilters} />
          </div>
        );
      }}
    </Formik>
  );
};

const FilterStatuses = ({
  statuses,
  sumOfAllFilteredItems,
  applyFilters,
  setColumnFilters,
  columnFilters,
}: {
  statuses: string[];
  sumOfAllFilteredItems: number;
  applyFilters: () => void;
  setColumnFilters: (value: any) => void;
  columnFilters: any;
}) => {
  const [open, setOpen] = useState(false);
  const { values, setFieldValue } = useFormikContext<any>();

  return (
    <>
      <Popover
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) {
            setFieldValue(
              'statuses',
              columnFilters.find((item) => item.id === 'status')?.value || [],
            );
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="secondary-gray"
            onClick={() => {}}
            className="flex gap-2 items-center relative"
          >
            {sumOfAllFilteredItems &&
              !!columnFilters.find((item) => item.id === 'status')?.value?.length && (
                <CountIcon count={sumOfAllFilteredItems} className="absolute -top-2 -right-2" />
              )}
            <FilterLines className="w-5 h-5 max-w-[20px]" />
            More filters
          </Button>
        </PopoverTrigger>
        <PopoverContent
          avoidCollisions={false}
          align={window.innerWidth < 480 ? 'start' : 'end'}
          side="bottom"
          className="w-auto p-0"
        >
          <Form className="w-[300px] p-4">
            <HeadingH4 className="mb-5">Filter by status</HeadingH4>
            <div className="grid gap-6 ">
              {statuses.map((status, index) => {
                return (
                  <FormCheckbox
                    key={index}
                    name={status}
                    label={status}
                    id={status}
                    checked={!!values.statuses.includes(status)}
                    labelClassName="text-gray-700 text-sm leading-[16px] cursor-pointer"
                    checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                    variant={'secondary'}
                    onChange={(value) => {
                      if (values.statuses.includes(status)) {
                        setFieldValue(
                          'statuses',
                          values.statuses.filter((item) => item !== status),
                        );
                        return;
                      }
                      setFieldValue('statuses', [...values.statuses, status]);
                    }}
                  />
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="secondary-gray"
                type="button"
                onClick={() => {
                  setColumnFilters((prev) => {
                    const filtered = prev.filter((item) => item.id !== 'status');
                    return [...filtered, { id: 'status', value: [] }];
                  });
                  setFieldValue('statuses', []);
                  setOpen(false);
                }}
                className="w-full mt-4"
              >
                Reset
              </Button>
              <Button
                variant="tertiary"
                type="button"
                onClick={() => {
                  applyFilters();
                  setOpen(false);
                }}
                className="w-full mt-4"
              >
                Apply
              </Button>
            </div>
          </Form>
        </PopoverContent>
      </Popover>
    </>
  );
};
const SortQuotes = ({
  applyFilters,
  hideFilters,
}: {
  applyFilters: () => void;
  hideFilters?: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Popover
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="secondary-gray"
            onClick={() => {}}
            className="flex gap-2 items-center relative"
          >
            <FilterLines className="w-5 h-5 max-w-[20px]" />
            Sort by
          </Button>
        </PopoverTrigger>
        <PopoverContent
          avoidCollisions={false}
          align={window.innerWidth < 480 && hideFilters ? 'start' : 'end'}
          side="bottom"
          className="w-auto p-0"
        >
          <Form className="w-[263px] sm:w-[300px] p-4">
            <HeadingH4 className="mb-5">Sort shipments</HeadingH4>
            <div className="grid gap-6">
              <RadioBoxClassic name="sortBy" title="Cost: Low to High" value="lowPrice" />
              <RadioBoxClassic name="sortBy" title="Cost: High to Low" value="highPrice" />
              <RadioBoxClassic name="sortBy" title="Delivery date: newest" value="newest" />
              <RadioBoxClassic name="sortBy" title="Delivery date: oldest" value="oldest" />
            </div>

            <Button
              variant="tertiary"
              type="button"
              onClick={() => {
                applyFilters();
                setOpen(false);
              }}
              className="w-full mt-4"
            >
              Apply sort
            </Button>
          </Form>
        </PopoverContent>
      </Popover>
    </>
  );
};
