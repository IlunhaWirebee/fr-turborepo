import { LineItemForm } from '@/components/LineItems/LineItemForm';
import { FieldArray, useFormikContext } from 'formik';
import { inLbFormWeightUnitsValue, unitsList } from './Constants';
import { Plus } from 'lucide-react';
import { userState } from '@/states/user';
import { useRecoilValue } from 'recoil';
import { FormCheckbox } from '../Shared/Checkbox';
import { unitsState } from '@/states/company';
import { DefaultUnitsSkeleton } from '@/features/Dashboard/ItemCatalogFeature/DefaultUnits';
import { FormSelect } from '@/components/Shared/Select';
import { Alert } from '@/components/Shared/Alert';
import { Button } from '@/components/Shared/Button';
import { ArrowNarrowRight } from '@/components/Shared/Icons';
import { AmountNumber } from '@/components/Shared/AmountNumber';
import { useCallback } from 'react';

export function LineItemsForm({ quotesEmptyState, setQuotesEmptyState }) {
  const { submitForm, setFieldValue, errors, setFieldError, setFieldTouched, values } =
    useFormikContext();
  const { user } = useRecoilValue(userState);
  const { isLoading } = useRecoilValue(unitsState);

  const onSubmit = useCallback(() => {
    let isValid = true;

    if (values['originZip'].includes('-') && values['originZip'].length > 5) {
      setFieldTouched('origin');
      setTimeout(() => {
        setFieldError('origin', 'Invalid zip code — must be 5 digits');
      }, 100);
      isValid = false;
    }

    if (values['destinationZip'].includes('-') && values['destinationZip'].length > 5) {
      setFieldTouched('destination');
      setTimeout(() => {
        setFieldError('destination', 'Invalid zip code — must be 5 digits');
      }, 100);
      isValid = false;
    }
    if (!isValid) {
      console.log('Form is not valid');
      return;
    }
    setFieldError('origin', '');
    setFieldError('destination', '');
    submitForm();
  }, [submitForm, errors, setFieldValue, values]);

  const initialValues = {
    itemDescription: '',
    nmfc: '',
    weight: '',
    quantity: '',
    packaging: undefined,
    length: '',
    width: '',
    height: '',
    freightClass: undefined,
    hazardousMaterials: false,
    stackable: false,
    UNNumber: '',
    packingGroup: undefined,
    saveToCatalog: true,
    itemSavedToCatalog: false,
  };

  return (
    <>
      <FieldArray name="lineItems">
        {({ remove, push }) => (
          <>
            <div className="border border-gray-300 bg-white rounded-xl mb-6 shadow-sm">
              <div className="py-[28px] px-6 relative  gap-4 flex sm:items-center justify-between sm:flex-row flex-col">
                <div className="flex gap-6 items-center">
                  <h2 className="text-lg font-medium">Items</h2>
                  <div className="flex ">
                    {isLoading && user && <DefaultUnitsSkeleton withText={false} />}
                    {!isLoading && (
                      <FormSelect
                        name="units"
                        values={unitsList}
                        placeholder="Units"
                        className="sm:w-[245px] w-[180px]"
                        labelInsideItemText="Units"
                        selectValueClassName="text-gray-900"
                        onChange={(name, value) => {
                          setFieldValue('units', value);
                        }}
                      />
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <FormCheckbox
                    name={`stackable`}
                    id={`stackable`}
                    label="Stackable"
                    labelClassName="text-gray-700 text-sm"
                    checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                    variant={'secondary'}
                    checked={!!values['stackable']}
                    onChange={(value) => {
                      setFieldValue(`stackable`, value);
                    }}
                  />
                </div>

                <div className="absolute bottom-0 left-0 h-[1px] w-full bg-gray-200"></div>
              </div>

              <div>
                {values['lineItems']?.length > 0
                  ? values['lineItems'].map((_, index) => (
                      <div
                        key={index}
                        className="py-[28px] px-6 border-b border-gray-200 last:border-none"
                      >
                        <LineItemForm
                          formName={'lineItems'}
                          index={index}
                          remove={remove}
                          user={user}
                        />
                      </div>
                    ))
                  : null}
              </div>
            </div>
            {quotesEmptyState && (
              <Alert
                onClose={() => setQuotesEmptyState(false)}
                showCloseIcon
                iconClassName="min-w-[20px] w-5 h-5 "
                variant={'error'}
                title="No Suitable Results Found"
                headingClassName="mb-1"
                text="Currently, we couldn't find any suitable results based on the provided parameters. Please try adjusting your search criteria and give it another go. Your success may be just around the corner! Thank you for using our service and your understanding."
                className="mb-3 w-full p-4 lg:pr-[200px] rounded-xl"
              ></Alert>
            )}
            <div className="flex mt-6 justify-between items-end">
              <Button
                className="flex gap-2 px-[18px] py-2.5 font-semibold"
                variant="tertiary-brown"
                onClick={() => push(initialValues)}
              >
                <Plus className="w-5 h-5" /> <span>1 item</span>
              </Button>

              <div className="flex gap-5 sm:items-center sm:flex-row flex-col items-baseline">
                <div className="text-sm font-medium leading-none text-gray-700 flex gap-1">
                  Total weight:{' '}
                  <AmountNumber
                    amount={
                      values['lineItems']?.length > 0 &&
                      values['lineItems'].reduce((total, item) => {
                        return total + item.quantity * item.weight;
                      }, 0)
                    }
                  ></AmountNumber>
                  {values['units'] === inLbFormWeightUnitsValue ? 'lb' : 'kg'}
                </div>
                <Button
                  type="submit"
                  variant="tertiary"
                  onClick={onSubmit}
                  className="flex gap-2 px-[18px] py-2.5 font-semibold min-w-[200px]"
                >
                  <span>Next</span>
                  <ArrowNarrowRight className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </FieldArray>
    </>
  );
}
