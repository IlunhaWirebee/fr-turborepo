import { dimensionsKeys } from '@/constants/freightClass';
import { useFreightClass } from '@/hooks/useFreightClass';
import {
  getPackagingNamesForSingleForm,
  usePackagingChangeForSingleForm,
} from '@/hooks/usePackagingChange';
import { FormikValues, useFormikContext } from 'formik';
import { ReactNode, useEffect } from 'react';
import {
  freightClassesList,
  inLbFormWeightUnitsValue,
  packingGroups,
} from '@/components/LineItems/Constants';
import { FormSelect } from '@/components/Shared/Select';
import { getPalletPackaging } from '@/lib/helpers';
import { Input } from '@/components/Shared/Input';
import { Label } from '@/components/Shared/Label';
import { Alert } from '@/components/Shared/Alert';
import { Button } from '@/components/Shared/Button';
import { ArrowNarrowRight } from '@/components/Shared/Icons';
import { cn } from '@/lib/utils';
import { FormCheckbox } from '@/components/Shared/Checkbox';

export const LineItemSingleForm = ({
  hideFirstLineInputs,
  submitBtn,
  handleHeaderWidth,
}: {
  hideFirstLineInputs?: boolean;
  submitBtn?: ReactNode;
  handleHeaderWidth?: (isSelectOpened: boolean) => void;
}) => {
  const { values, setFieldValue, setFieldTouched } = useFormikContext<any>();
  const { units, packaging } = values as FormikValues;

  const { onPackagingChange, packagingItems } = usePackagingChangeForSingleForm(units, packaging);
  const { selectedPackagingNameInPlural, selectedPackagingNameInSingular } =
    getPackagingNamesForSingleForm(packaging);
  const freightClass = useFreightClass(units, values);
  useEffect(() => {
    const packagingValue =
      values['packaging'] === '120'
        ? getPalletPackaging(values['length'], values['width'], units)?.value
        : values['packaging'];

    if (!packagingValue) {
      return;
    }
    setFieldValue('packaging', packagingValue);
  }, []);

  return (
    <>
      <ItemsGrid>
        {!hideFirstLineInputs && (
          <>
            <Input
              name={`itemDescription`}
              className="lg:col-start-1 lg:col-end-5 mb-4"
              label="Item description*"
              placeholder="Enter a description"
            />
            <div className="grid lg:col-start-5 lg:col-end-6 gap-4 ">
              <Input name={`nmfc`} className=" mb-4" label="NMFC" placeholder="Enter" />
            </div>
          </>
        )}

        <div className="grid md:grid-cols-2 gap-4 lg:col-start-1 lg:col-end-4">
          <FormSelect
            name={`packaging`}
            label="Packaging*"
            placeholder="Select"
            containerClassName="mb-0"
            onChange={onPackagingChange}
            onOpenChange={(isOpen) => {
              handleHeaderWidth?.(isOpen);
            }}
            values={packagingItems}
            selectValueClassName="text-gray-900"
            selectContentClassName="z-[101]"
            cutLongSelectedNames={window?.innerWidth > 1024}
          ></FormSelect>
          <div className="">
            <div className="text-sm font-medium leading-none text-gray-700 mb-2 block">
              Dimension (LxWxH),{' '}
              <span className="font-bold">{units === inLbFormWeightUnitsValue ? 'in' : 'cm'}</span>*
            </div>
            <div className="grid grid-cols-3 gap-2 ">
              <Input
                type="number"
                name={`length`}
                placeholder="L"
                disabled={dimensionsKeys.hasOwnProperty(packaging)}
                min={1}
                className="mb-4"
                inputClassName={'pr-6'}
              />
              <Input
                type="number"
                name={`width`}
                placeholder="W"
                disabled={dimensionsKeys.hasOwnProperty(packaging)}
                min={1}
                className="mb-4"
                inputClassName={'pr-6'}
              />
              <Input
                type="number"
                name={`height`}
                placeholder="H"
                min={1}
                className="mb-4"
                inputClassName={'pr-6'}
              />
            </div>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4 lg:col-start-4 lg:col-end-7">
          <div className="">
            <Label
              htmlFor="number"
              className="text-sm font-medium leading-none text-gray-700 mb-2 block whitespace-nowrap"
            >
              Weight of 1 {selectedPackagingNameInSingular || 'pallet'},{' '}
              <span className="font-bold">{units === inLbFormWeightUnitsValue ? 'lb' : 'kg'}</span>*
            </Label>
            <Input
              type="number"
              name={`weight`}
              className="md:mb-4 mb-0"
              placeholder="Enter"
              min={1}
            />
          </div>

          <Input
            type="number"
            name={`quantity`}
            label={`Quantity of ${selectedPackagingNameInPlural || 'pallets'}*`}
            className="md:mb-4 mb-0"
            placeholder="Enter"
            min={1}
          />
          <div className="mb-4">
            <FormSelect
              name={`freightClass`}
              className="rounded-lg"
              label="Freight Class*"
              values={freightClassesList}
              onOpenChange={(isOpen) => {
                handleHeaderWidth?.(isOpen);
              }}
              placeholder="Select"
              selectValueClassName="text-gray-900"
              selectContentClassName="z-[101]"
            />
          </div>
        </div>
      </ItemsGrid>
      {freightClass && freightClass !== values.freightClass && (
        <Alert
          iconClassName="min-w-[20px]"
          variant={'warning'}
          title="The estimated class based on the dimensions differs from the class you have selected. If you are not sure about the class please contact your sales representative."
          headingClassName="font-normal text-warning-700 text-sm"
          text=""
          className="mb-3 w-full font-normal text-warning-600 p-4"
        >
          <Button
            onClick={() => {
              setFieldValue(`freightClass`, freightClass);
            }}
            variant="link"
            className="flex gap-2 items-center text-warning-700 font-bold  p-0 mt-3 h-auto"
          >
            <span> Click to use the estimated class ({freightClass})</span>
            <ArrowNarrowRight className="w-5 text-warning-700" />
          </Button>
        </Alert>
      )}
      <ItemsGrid
        className={cn(
          'relative',
          'md:grid-cols-3 grid-cols-1 lg:grid-cols-3 flex flex-col gap-4 md:grid',
          submitBtn && 'lg:grid-cols-4',
        )}
      >
        <div
          className={cn(
            'self-center w-full',
            !submitBtn && 'row-start-1 col-start-1 col-end-1 self-start',
          )}
        >
          <FormCheckbox
            name={`hazardousMaterials`}
            id="hazardousMaterials"
            label="Hazardous Materials"
            checked={!!values.hazardousMaterials}
            labelClassName="text-gray-700 text-sm"
            checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
            variant={'secondary'}
            onChange={(value) => {
              setFieldValue(`hazardousMaterials`, value);
              if (!value) {
                setFieldValue(`UNNumber`, '');
                setFieldValue(`packingGroup`, undefined);
              }
            }}
          />
        </div>

        {values.hazardousMaterials && (
          <>
            <div
              className={cn(
                'self-center w-full',
                !submitBtn && 'lg:col-start-1 lg:col-end-2 md:row-start-2 self-start',
              )}
            >
              <Input type="text" name={`UNNumber`} placeholder="UN Number ..." className="mb-0" />
            </div>
            <div
              className={cn(
                'self-center w-full',
                !submitBtn &&
                  'lg:col-start-2 lg:col-end-2 md:row-start-2 md:col-start-2 md:col-end-4 self-start',
              )}
            >
              <FormSelect
                name={`packingGroup`}
                values={packingGroups}
                placeholder="Packing Group"
                onOpenChange={(isOpen) => {
                  handleHeaderWidth?.(isOpen);
                }}
                className="mb-0"
                selectValueClassName="text-gray-900"
                selectContentClassName="z-[101]"
                cutLongSelectedNames={window?.innerWidth > 767}
              />
            </div>
          </>
        )}
        {submitBtn && (
          <div className={cn('flex justify-end lg:col-start-4 lg:col-end-4 w-full')}>
            {submitBtn}
          </div>
        )}
      </ItemsGrid>
    </>
  );
};

export const ItemsGrid = ({ children, className }: { children: ReactNode; className?: string }) => {
  return <div className={cn('grid gap-x-4 relative lg:grid-cols-6', className)}>{children}</div>;
};
