import { Modal } from '@/components/Shared/Modal';
import { Form, Formik } from 'formik';
import { BookOpen } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Input } from '@/components/Shared/Input';
import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { PlacesAutocomplete } from '@/components/PlacesAutocomplete';
import { VALIDATION_RULES, phoneNumberValidation } from '@/lib/validations';
import { onKeyDownInsideForm } from '@/lib/helpers';
import { InputPhone } from '@/components/Shared/InputPhone';

export const AddressBookModal = ({
  addModalState,
  setAddModalState,
  onSubmit,
  initialValues,
  isLoading,
}) => {
  return (
    <Modal
      modalState={addModalState}
      onCloseModal={() => setAddModalState(false)}
      className="p-6 items-start  max-w-[740px] w-[90vw]  min-w-[330px] h-[90vh] sm:h-auto overflow-y-auto"
    >
      <Formik
        initialValues={initialValues}
        validationSchema={Yup.object({
          companyName: Yup.string()
            .required('Required')
            .matches(VALIDATION_RULES.lang, 'Invalid character(s).')
            .min(3, 'Location Name must be no greater than 50 and at least 3 characters long')
            .max(50, 'Location Name must be no greater than 50 and at least 3 characters long'),
          email: Yup.string()
            .email('Invalid email address')
            .required('Required')
            .matches(VALIDATION_RULES.email, 'Invalid email address'),

          firstName: Yup.string()
            .required('Required')
            .max(50, 'First name must be no greater than 50 and at least 1 character long')
            .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),

          lastName: Yup.string()
            .required('Required')
            .max(50, 'Last name must be no greater than 50 and at least 1 character long')
            .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),
          phone: Yup.string()
            .required('Required')
            .test('phone', 'Please enter valid phone number', phoneNumberValidation),
          address1: Yup.string().required('Required'),
          city: Yup.string(),
          state: Yup.string()
            .min(2, 'State must be 2 characters long')
            .max(2, 'State must be 2 characters long'),
          zipCode: Yup.string().required('Required'),
          cityStateZipCode: Yup.string().required('Required'),
        })}
        onSubmit={onSubmit}
      >
        {({ isSubmitting, setFieldValue, values, setFieldTouched, submitForm, setFieldError }) => {
          return (
            <Form className="w-full h-full sm:h-auto" onKeyDown={onKeyDownInsideForm}>
              <div className="flex gap-4 pb-5">
                <div className="w-12 h-12 p-3 bg-white rounded-[10px] shadow border border-gray-200 justify-center items-center flex">
                  <BookOpen className="w-6 h-6 text-gray-700" />
                </div>
                <div className="flex flex-col gap-1">
                  <HeadingH4>Manage address</HeadingH4>
                  <Paragraph className="text-sm">
                    Effortlessly manage your address information.
                  </Paragraph>
                </div>
              </div>
              <div className="w-full pb-5 sm:pb-0">
                <Input
                  name="companyName"
                  type="text"
                  label="Location Name*"
                  placeholder="Enter"
                  className="mb-4"
                  data-1p-ignore
                ></Input>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="firstName"
                    type="text"
                    label="First name*"
                    placeholder="Enter"
                    className="mb-0"
                    data-1p-ignore
                  ></Input>
                  <Input
                    name="lastName"
                    type="text"
                    label="Last name*"
                    className="mb-0"
                    placeholder="Enter"
                    data-1p-ignore
                  ></Input>
                  <Input
                    name="email"
                    type="text"
                    label="Email*"
                    className="mb-0"
                    placeholder="Enter"
                    data-1p-ignore
                  ></Input>
                  <InputPhone
                    name="phone"
                    type="phone"
                    label="Phone*"
                    placeholder="Enter your number"
                    isLargeInput={false}
                    className={'mb-0'}
                    data-1p-ignore
                  ></InputPhone>
                </div>
                <HorizontalLine className="my-4" />

                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    name="address1"
                    type="text"
                    label="Address 1*"
                    className="mb-0"
                    placeholder="Enter"
                    data-1p-ignore
                  ></Input>
                  <Input
                    name="address2"
                    type="text"
                    label="Address 2"
                    className="mb-0"
                    placeholder="Enter"
                    data-1p-ignore
                  ></Input>
                  <PlacesAutocomplete
                    className="mb-0"
                    setSelected={async (data: any) => {
                      const { zipCode, state, country, city, lng, lat } = data;
                      setFieldValue('zipCode', zipCode);
                      setFieldValue('state', state);
                      setFieldValue('city', city);
                      setFieldValue('country', country);
                      setFieldValue('lat', lat);
                      setFieldValue('lng', lng);
                    }}
                    onClear={() => {
                      setFieldValue('zipCode', '');
                      setFieldValue('state', '');
                      setFieldValue('city', '');
                      setFieldValue('country', '');
                      setFieldValue('lat', '');
                      setFieldValue('lng', '');
                    }}
                    label={'City, state, zip code*'}
                    name={'cityStateZipCode'}
                    placeholder="Enter"
                    labelClassName={
                      'text-gray-700 font-medium focus-visible:ring-transparent ring-offset-transparent focus-visible:border-gray-300'
                    }
                  ></PlacesAutocomplete>
                </div>

                <div className="w-full mt-8 flex justify-between gap-3">
                  <Button
                    variant={'tertiary-gray'}
                    className="w-full"
                    type="button"
                    onClick={() => {
                      setAddModalState(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant={'tertiary'}
                    className="w-full"
                    type="button"
                    onClick={() => {
                      const zipCode = values.zipCode;

                      if (zipCode.length < 5 || zipCode.includes('-')) {
                        setFieldTouched('zipCode', true);
                        setTimeout(() => {
                          setFieldError('cityStateZipCode', 'Invalid zip — must be 5 digits');
                        }, 100);
                        return;
                      }
                      submitForm();
                    }}
                    isLoading={isLoading}
                    disabled={isLoading || isSubmitting}
                  >
                    Save
                  </Button>
                </div>
              </div>
            </Form>
          );
        }}
      </Formik>
    </Modal>
  );
};
