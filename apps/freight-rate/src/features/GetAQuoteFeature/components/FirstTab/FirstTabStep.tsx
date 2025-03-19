import { Field, Form } from 'formik';
import { LocationMap } from '@/components/Map/LocationMap';
import { useGetLocationData } from '@/hooks/useGetLocationData';
import { LineItemsForm } from '@/components/LineItems/LineItemsForm';
import { Accessorials } from '@/components/Accessorials';
import { RadioBoxTertiary } from '@/components/Shared/RadioBox';
import { useLoadScript } from '@react-google-maps/api';
import { useScrollToSectionWhenFormikError } from '@/hooks/useScrollToSectionWhenFormikError';
import { useEffect, useState } from 'react';
import { CalendarDatePicker } from '@/components/Shared/DatePicker';
import { QuotesBlockHeader, QuotesBlockMain, QuotesBlockSlot } from '../../QuotesSlots';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Input } from '@/components/Shared/Input';
import * as Yup from 'yup';

type LocationItem = {
  name: string;
  label: string;
  onChange: (name: string, value: string) => void;
  isLoaded: boolean;
};

export function FirstTabStep({
  setFieldValue,
  values,
  quotesEmptyState,
  setQuotesEmptyState,
  className,
  validationSchema,
  setValidationSchema,
}) {
  useScrollToSectionWhenFormikError('#location');

  useEffect(() => {
    if (values.originAccessorialsType === '68') {
      setValidationSchema(
        validationSchema.concat(
          Yup.object().shape({
            mawbNumber: Yup.string().required('Required'),
            hawbNumber: Yup.string().required('Required'),
            loadReleaseNumber: Yup.string().required('Required'),
            lastFreeDay: Yup.date(),
          }),
        ),
      );
      return;
    }
    setValidationSchema(
      validationSchema.concat(
        Yup.object().shape({
          mawbNumber: Yup.string(),
          hawbNumber: Yup.string(),
          loadReleaseNumber: Yup.string(),
          lastFreeDay: Yup.date(),
        }),
      ),
    );
  }, [values.originAccessorialsType]);
  return (
    <div className={className}>
      <Form className="flex" id="get-quotes">
        <div className="flex gap-4 p-1.5 border mb-4 border-gray-300 bg-white rounded-lg">
          <div className="md:min-w-[200px] min-w-[140px]">
            <RadioBoxTertiary value="ltl" name="shipmentType" title="LTL"></RadioBoxTertiary>
          </div>
          <div className="md:min-w-[200px] min-w-[140px]">
            <RadioBoxTertiary
              value="truckload"
              name="shipmentType"
              title="Truckload"
              disabled={true}
            ></RadioBoxTertiary>
          </div>
        </div>
      </Form>
      <LocationTable onChange={setFieldValue} />
      {values.originAccessorialsType === '68' && (
        <Field component={AirportData} name="airportData" />
      )}
      <LineItemsForm
        values={values}
        quotesEmptyState={quotesEmptyState}
        setQuotesEmptyState={setQuotesEmptyState}
      />
    </div>
  );
}

export function LocationTable({ onChange }) {
  const [libraries] = useState<any>(['places']);
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: libraries,
  });
  const today = new Date();
  return (
    <div className="pt-4" id="location">
      <div className="border border-gray-300 bg-white rounded-xl mb-6 shadow-sm">
        <div className="py-[28px] px-6 relative flex gap-3 sm:gap-6 sm:items-center flex-col sm:flex-row ">
          <div className="absolute bottom-0 left-0 h-[1px] w-full bg-gray-200"></div>
          <h2 className="text-lg text-gray-900 font-semibold">Location and date</h2>
        </div>
        <div className="grid md:grid-cols-2 grid-cols-1 md:gap-4 relative py-[28px] border-b border-gray-300">
          <div className="px-6">
            <CalendarDatePicker
              name="pickUpDate"
              placeholder="Requested pickup date"
              className="w-full"
              disabled={[{ before: today }, { dayOfWeek: [0, 6] }]}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 grid-cols-1 md:gap-4 relative">
          <div className="absolute top-0 h-full w-[1px] bg-gray-200 left-1/2 -translate-x-1/2 md:block hidden"></div>
          <div className="xl:grid flex flex-col gap-4 p-6 xl:grid-cols-2 md:border-none border-b border-gray-200">
            <LocationItem
              name="origin"
              label="Pickup Location"
              onChange={onChange}
              isLoaded={isLoaded}
            />
            <Accessorials fieldName="origin" />
          </div>
          <div className="xl:grid flex flex-col gap-4 p-6 xl:grid-cols-2">
            <LocationItem
              name="destination"
              label="Drop-off Location"
              onChange={onChange}
              isLoaded={isLoaded}
            />
            <Accessorials fieldName="destination" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function LocationItem({ name, label, onChange, isLoaded }: LocationItem) {
  const { getLocationFromUrl } = useGetLocationData();

  const { initialValues, hookIsLoaded } = getLocationFromUrl({ name, onChange });

  if (!isLoaded || !hookIsLoaded) {
    return <div>Loading...</div>;
  }
  return (
    <LocationMap name={name} label={label} onChange={onChange} initialValues={initialValues} />
  );
}

export const AirportData = () => {
  const today = new Date();
  return (
    <QuotesBlockSlot>
      <QuotesBlockHeader>
        <h2 className="text-lg text-gray-900 font-semibold mb-1">СFS Airport Data</h2>
        <Paragraph className="text-gray-600 font-normal text-sm">
          You've Selected Accessorials - Airport PU. Kindly Complete the Form to Access CFS Airport
          Data.
        </Paragraph>
      </QuotesBlockHeader>
      <QuotesBlockMain>
        <div className="grid md:grid-cols-4 gap-4 w-full">
          <Input name="mawbNumber" label="MAWB number" placeholder="Enter" className="mb-0" />
          <Input
            name="loadReleaseNumber"
            label="Load release number"
            placeholder="Enter"
            className="mb-0"
          />
          <Input name="hawbNumber" label="HAWB number" placeholder="Enter" className="mb-0" />
          <div className="flex items-start w-full">
            <CalendarDatePicker
              name="lastFreeDay"
              placeholder="Last free day"
              className="sm:w-full w-full sm:mt-[22px]"
              wrapperClassName="w-full"
              errorClassName="static"
              disabled={{
                before: today,
              }}
            />
          </div>
        </div>
      </QuotesBlockMain>
    </QuotesBlockSlot>
  );
};
