import { Form, Formik, FormikErrors, FormikValues } from 'formik';
import { PlacesAutocomplete } from '@/components/PlacesAutocomplete';
import { useRouter } from 'next/router';
import { useGetLocationData } from '@/hooks/useGetLocationData';
import { useState } from 'react';
import { FormSelect } from '@/components/Shared/Select';
import { Button } from '@/components/Shared/Button';

const HeroForm = () => {
  const { getTaiLocation } = useGetLocationData();
  const router = useRouter();
  const [isLoading, setLoading] = useState<boolean>(false);
  const validateForm = (values: FormikValues) => {
    const errors: FormikErrors<FormikValues> = {};

    if (!values.shipmentType) {
      errors.shipmentType = 'Required';
    }

    if (!values.origin) {
      errors.origin = 'Required';
    }

    if (!values.destination) {
      errors.destination = 'Required';
    }

    return errors;
  };

  const handleHeaderWidth = (isSelectOpened: boolean) => {
    const header = document.querySelector('header');
    const headerParent = header?.parentElement;

    if (!header) {
      return;
    }
    if (isSelectOpened) {
      header.style.width = headerParent?.clientWidth + 'px';
      return;
    }
    header.style.width = '100%';
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-xl py-8 sm:px-14 px-6 border-4 border-yellow-400">
        <Formik
          initialValues={{
            origin: '',
            originZip: '',
            originCity: '',
            originState: '',
            destination: '',
            destinationZip: '',
            destinationCity: '',
            destinationState: '',
            shipmentType: 'ltl',
          }}
          validate={validateForm}
          onSubmit={async (values, { setFieldError }) => {
            setLoading(true);
            try {
              if (!values.originZip) {
                setFieldError('origin', 'Required');
                setLoading(false);
                return;
              }
              if (!values.destinationZip) {
                setFieldError('destination', 'Required');
                setLoading(false);
                return;
              }
              const [originCountry, destinationCountry] = await Promise.all([
                getTaiLocation(values.originZip),
                getTaiLocation(values.destinationZip),
              ]);

              if (!originCountry) {
                setFieldError('origin', 'Please enter valid zip');
                setLoading(false);
                return;
              }
              if (!destinationCountry) {
                setFieldError('destination', 'Please enter valid zip');
                setLoading(false);
                return;
              }

              router.push(
                {
                  pathname: '/get-a-quote',
                  query: {
                    ...router.query,
                    origin: values.origin,
                    originZip: values.originZip,
                    originCity: values.originCity,
                    originState: values.originState,
                    destination: values.destination,
                    destinationZip: values.destinationZip,
                    destinationCity: values.destinationCity,
                    destinationState: values.destinationState,
                  },
                },
                undefined,
                { shallow: false },
              );
            } catch (error) {
              console.error('error', error);
            }
          }}
        >
          {({ setFieldValue }) => {
            return (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 xl:gap-12 sm:gap-4 gap-2 grid-cols-1">
                <PlacesAutocomplete
                  className="mb-0"
                  setSelected={(data: any) => {
                    const { zipString, zipCode, city, state } = data;
                    setFieldValue('origin', zipString);
                    setFieldValue('originZip', zipCode);
                    setFieldValue('originCity', city);
                    setFieldValue('originState', state);
                  }}
                  label={'Pickup Location'}
                  name={'origin'}
                  withoutGoogleApi
                  inputErrorClassName="lg:absolute lg:-bottom-20px"
                  labelClassName={'text-gray-800 font-semibold'}
                  inputClassName={'text-[17px] h-[44px] placeholder:text-[17px]'}
                  clearIconClassName={'top-[32px]'}
                ></PlacesAutocomplete>
                <PlacesAutocomplete
                  setSelected={(data: any) => {
                    const { zipString, zipCode, city, state } = data;
                    setFieldValue('destination', zipString);
                    setFieldValue('destinationZip', zipCode);
                    setFieldValue('destinationCity', city);
                    setFieldValue('destinationState', state);
                  }}
                  label={'Drop-off Location'}
                  name={'destination'}
                  withoutGoogleApi
                  inputClassName={'text-[17px] h-[44px]'}
                  inputErrorClassName="lg:absolute lg:-bottom-20px"
                  labelClassName={'text-gray-800 font-semibold  placeholder:text-[17px]'}
                  clearIconClassName={'top-[32px]'}
                ></PlacesAutocomplete>
                <Form className="grid lg:grid-cols-2 lg:col-start-3 lg:col-end-5 sm:col-start-1 sm:col-end-3 xl:gap-12 sm:gap-4 gap-4">
                  <FormSelect
                    values={[
                      { label: 'LTL', value: 'ltl' },
                      { label: 'Truckloads', value: 'truckloads', disabled: true },
                    ]}
                    onChange={(e, value) => {
                      setFieldValue(e, value);
                    }}
                    onOpenChange={(isOpen) => {
                      handleHeaderWidth(isOpen);
                    }}
                    value="ltl"
                    name={'shipmentType'}
                    className={'text-[17px] h-[44px] placeholder:text-[17px]'}
                    placeholder={'Select Shipment Type'}
                    label="Shipment Type"
                    labelClassName={'text-gray-800 font-semibold'}
                  ></FormSelect>
                  <div className="mt-auto w-full">
                    <Button
                      variant="primary-indigo"
                      className="mb-2 w-full text-[16px] font-semibold h-[44px]"
                      type="submit"
                      isLoading={isLoading}
                    >
                      Start Quote
                    </Button>
                  </div>
                </Form>
              </div>
            );
          }}
        </Formik>
      </div>
    </>
  );
};

export default HeroForm;
