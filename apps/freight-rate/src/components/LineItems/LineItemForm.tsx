import { dimensionsKeys } from '@/constants/freightClass';
import { useFreightClass } from '@/hooks/useFreightClass';
import { getPackagingNames, usePackagingChange } from '@/hooks/usePackagingChange';
import { FormikValues, useFormikContext } from 'formik';
import { ReactNode } from 'react';
import { freightClassesList, inLbFormWeightUnitsValue, packingGroups } from './Constants';
import { User } from '@/@types/main';
import { LineItemsAutocomplete } from './LineItemsAutocomplete';
import { FormCheckbox } from '../Shared/Checkbox';
import { Input } from '@/components/Shared/Input';
import { Button } from '@/components/Shared/Button';
import { FormSelect } from '@/components/Shared/Select';
import { Label } from '@/components/Shared/Label';
import { Alert } from '@/components/Shared/Alert';
import { ArrowNarrowRight, Trash } from '@/components/Shared/Icons';
import { cn } from '@/lib/utils';

export const LineItemForm = ({
  formName,
  index,
  remove,
  user,
}: {
  formName: string;
  index: number;
  remove: (index: number) => void;
  user: User | null;
}) => {
  const { values, setFieldValue } = useFormikContext();
  const { lineItems, units } = values as FormikValues;

  const { onPackagingChange, packagingItems } = usePackagingChange(lineItems, formName, index);
  const { selectedPackagingNameInPlural, selectedPackagingNameInSingular } = getPackagingNames(
    lineItems,
    index,
  );
  const freightClass = useFreightClass(units, lineItems[index]);

  return (
    <>
      <div className="flex justify-end lg:mb-4 mb-8">
        {user ? (
          <FormCheckbox
            name={`${formName}.${index}.saveToCatalog`}
            id={`${formName}.${index}.saveToCatalog`}
            label="Save new item to catalog"
            checked={!!lineItems[index].saveToCatalog}
            labelClassName="text-gray-700 text-sm leading-[16px]"
            checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
            variant={'secondary'}
            disabled={lineItems[index].itemSavedToCatalog}
            onChange={(value) => {
              setFieldValue(`${formName}.${index}.saveToCatalog`, value);
            }}
          />
        ) : (
          ''
        )}
      </div>
      <ItemsGrid className="">
        {user ? (
          <div className="col-start-1 xl:col-end-3 mb-4 relative">
            <LineItemsAutocomplete
              name={`itemDescription`}
              setFieldValue={setFieldValue}
              label={'Item description'}
              initialState={lineItems[index].itemDescription}
              index={index}
              formName={formName}
              units={units}
            />
          </div>
        ) : (
          <Input
            name={`${formName}.${index}.itemDescription`}
            className="col-start-1 xl:col-end-3 mb-4"
            label="Item description"
            placeholder="Enter a description"
          />
        )}

        <div className="grid lg:grid-cols-3 xl:col-start-3 xl:col-end-5 gap-2 ">
          <Input
            name={`${formName}.${index}.nmfc`}
            className=" mb-4"
            label="NMFC"
            placeholder="Enter"
          />
        </div>

        {lineItems.length > 1 ? (
          <div className="absolute lg:top-0 -top-[25px] right-0">
            <Button
              className="ml-auto lg:w-[66px] lg:h-[66px] w-10 h-10 flex items-center justify-center bg-gray-50 p-0"
              variant="secondary"
              onClick={() => remove(index)}
            >
              <Trash className="lg:w-6 lg:h-6 w-4 h-4 cursor-pointer text-error-600" />
            </Button>
          </div>
        ) : (
          <></>
        )}
      </ItemsGrid>
      <ItemsGrid>
        <FormSelect
          name={`${formName}.${index}.packaging`}
          label="Packaging"
          placeholder="Select"
          containerClassName="mb-4"
          onChange={onPackagingChange}
          values={packagingItems}
          selectValueClassName="text-gray-900"
        ></FormSelect>
        <div className="">
          <div className="text-sm font-medium leading-none text-gray-700 mb-2 block">
            Dimension (LxWxH),{' '}
            <span className="font-bold">{units === inLbFormWeightUnitsValue ? 'in' : 'cm'}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 ">
            <Input
              type="number"
              name={`${formName}.${index}.length`}
              placeholder="L"
              disabled={dimensionsKeys.hasOwnProperty(lineItems[index].packaging)}
              min={1}
              className="mb-4"
              inputClassName={'pr-6'}
            />
            <Input
              type="number"
              name={`${formName}.${index}.width`}
              placeholder="W"
              disabled={dimensionsKeys.hasOwnProperty(lineItems[index].packaging)}
              min={1}
              className="mb-4"
              inputClassName={'pr-6'}
            />
            <Input
              type="number"
              name={`${formName}.${index}.height`}
              placeholder="H"
              min={1}
              className="mb-4"
              inputClassName={'pr-6'}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-2 xl:col-start-3 xl:col-end-5">
          <div className="">
            <Label
              htmlFor="number"
              className="text-sm font-medium leading-none text-gray-700 mb-2 block"
            >
              Weight of 1 {selectedPackagingNameInSingular || 'pallet'},{' '}
              <span className="font-bold">{units === inLbFormWeightUnitsValue ? 'lb' : 'kg'}</span>
            </Label>
            <Input
              type="number"
              name={`${formName}.${index}.weight`}
              className="mb-4"
              placeholder="Enter"
              min={1}
            />
          </div>

          <Input
            type="number"
            name={`${formName}.${index}.quantity`}
            label={`Quantity of ${selectedPackagingNameInPlural || 'pallets'}`}
            className="mb-4"
            placeholder="Enter"
            min={1}
          />
          <div className="mb-4">
            <FormSelect
              name={`${formName}.${index}.freightClass`}
              label="Freight Class"
              values={freightClassesList}
              placeholder="Select"
              selectValueClassName="text-gray-900"
            />
          </div>
        </div>
      </ItemsGrid>
      {freightClass && freightClass !== lineItems[index].freightClass && (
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
              setFieldValue(`${formName}.${index}.freightClass`, freightClass);
            }}
            variant="link"
            className="flex gap-2 items-center text-warning-700 font-bold  p-0 mt-3 h-auto"
          >
            <span> Click to use the estimated class ({freightClass})</span>
            <ArrowNarrowRight className="w-5 text-warning-700" />
          </Button>
        </Alert>
      )}
      <ItemsGrid className="relative md:grid-cols-3 grid-cols-[1fr]">
        <div className="sm:row-start-1 sm:col-start-1 sm:col-end-1 mb-2.5 sm:mb-0">
          <FormCheckbox
            name={`${formName}.${index}.hazardousMaterials`}
            id={`${formName}.${index}.hazardousMaterials`}
            label="Hazardous Materials"
            checked={!!lineItems[index].hazardousMaterials}
            labelClassName="text-gray-700 text-sm"
            checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
            variant={'secondary'}
            onChange={(value) => {
              setFieldValue(`${formName}.${index}.hazardousMaterials`, value);
              if (!value) {
                setFieldValue(`${formName}.${index}.UNNumber`, '');
                setFieldValue(`${formName}.${index}.packingGroup`, undefined);
              }
            }}
          />
        </div>

        {lineItems[index].hazardousMaterials && (
          <div className="md:row-start-2 md:col-start-1 md:col-end-5 lg:grid-cols-4 sm:grid-cols-2 grid gap-2">
            <div className="lg:col-start-1 lg:col-end-1 mt-5 ">
              <Input
                type="text"
                name={`${formName}.${index}.UNNumber`}
                placeholder="UN Number"
                className="mb-0"
              />
            </div>
            <div className="lg:col-start-2 xl:col-end-2 lg:col-end-5 sm:mt-5">
              <FormSelect
                name={`${formName}.${index}.packingGroup`}
                values={packingGroups}
                placeholder="Packing Group"
                className="mb-0"
                cutLongSelectedNames
                selectValueClassName="text-gray-900"
              />
            </div>
          </div>
        )}
      </ItemsGrid>
    </>
  );
};

export const ItemsGrid = ({ children, className }: { children: ReactNode; className?: string }) => {
  return (
    <div className={cn('grid gap-x-4 relative xl:grid-cols-4 lg:grid-cols-2', className)}>
      {children}
    </div>
  );
};
