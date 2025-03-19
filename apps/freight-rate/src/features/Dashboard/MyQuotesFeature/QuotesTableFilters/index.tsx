import { Button } from '@/components/Shared/Button';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/Shared/DatePicker/Popover';
import { Form, Formik, useFormikContext } from 'formik';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { CountIcon } from '@/components/Dashboard/CountIcon';
import { RadioBoxClassic } from '@/components/Shared/RadioBoxGroup';
import { FilterLines } from '@/components/Shared/Icons';

export const QuotesTableFilters = ({
  initialQuotesList,
  setColumnFilters,
  columnFilters,
  hideFilters,
  sumOfAllFilteredItems,
  setColumnSort,
}) => {
  return (
    <Formik initialValues={{ sortBy: '', carrierSCACs: [] }} onSubmit={() => {}}>
      {({ values }) => {
        const allCarriers = initialQuotesList.map((quote) => quote.rateQuotes[0]);

        const uniqueCarriers = allCarriers.reduce((acc, current) => {
          const x = acc.find((item) => item.carrierSCAC === current.carrierSCAC);
          if (!x) {
            return acc.concat([current]);
          } else {
            return acc;
          }
        }, []);

        const applyFilters = () => {
          setColumnFilters((prev) => {
            const filtered = prev.filter((item) => item.id !== 'carrierSCAC');
            return [
              ...filtered,
              {
                id: 'carrierSCAC',
                value: values.carrierSCACs,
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
                  id: 'pickUpDate',
                  desc: false,
                },
              ];
            }
            if (sortValue === 'newest') {
              return [
                {
                  id: 'pickUpDate',
                  desc: true,
                },
              ];
            }
          });
        };

        return (
          <div className="flex gap-4">
            {!hideFilters && (
              <Filters
                carriers={uniqueCarriers}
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

const Filters = ({
  carriers,
  sumOfAllFilteredItems,
  applyFilters,
  setColumnFilters,
  columnFilters,
}: {
  carriers: any[];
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
              'carrierSCACs',
              columnFilters.find((item) => item.id === 'carrierSCAC')?.value || [],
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
            {!!sumOfAllFilteredItems &&
              !!columnFilters.find((item) => item.id === 'carrierSCAC')?.value?.length && (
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
            <HeadingH4 className="mb-5">Filter by carriers</HeadingH4>
            <div className="grid gap-6 ">
              {carriers.map((carrier, index) => {
                return (
                  <FormCheckbox
                    key={index}
                    name={carrier.carrierSCAC}
                    label={carrier.carrierName}
                    id={carrier.carrierSCAC}
                    checked={!!values.carrierSCACs?.includes(carrier.carrierSCAC)}
                    labelClassName="text-gray-700 text-sm leading-[16px] cursor-pointer"
                    checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                    variant={'secondary'}
                    onChange={(value) => {
                      if (values.carrierSCACs?.includes(carrier.carrierSCAC)) {
                        setFieldValue(
                          'carrierSCACs',
                          values.carrierSCACs.filter((item) => item !== carrier.carrierSCAC),
                        );
                        return;
                      }
                      setFieldValue('carrierSCACs', [...values.carrierSCACs, carrier.carrierSCAC]);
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
                    const filtered = prev.filter((item) => item.id !== 'carrierSCAC');
                    return [...filtered, { id: 'carrierSCAC', value: [] }];
                  });
                  setFieldValue('carrierSCACs', []);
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
              <RadioBoxClassic name="sortBy" title="Ship date: newest" value="newest" />
              <RadioBoxClassic name="sortBy" title="Ship date: oldest" value="oldest" />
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
