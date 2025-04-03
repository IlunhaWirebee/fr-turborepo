import { Paragraph } from '@/components/Typography/Paragraph';
import { Field, Form, Formik, FormikValues, useFormikContext } from 'formik';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
import { TimeInput } from '@/components/Shared/TimeInput';
import {
  QuotesBlockHeader,
  QuotesBlockMain,
  QuotesBlockSlot,
  QuotesGrid,
  QuotesGridContent,
} from '../../QuotesSlots';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { Input } from '@/components/Shared/Input';
import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { ArrowNarrowRight, InfoCircleBold, MapPinX } from '@/components/Shared/Icons';
import { Button } from '@/components/Shared/Button';
import { QuoteDetails } from '../QuoteDetails';
import { AddressBookAutocomplete } from '@/components/AddressBookAutocomplete';
import { format } from 'date-fns';
import { InputPhone } from '@/components/Shared/InputPhone';
import {
  LocationModalState,
  useThirdFromStep,
} from '@/features/GetAQuoteFeature/components/ThirdStep/useThirdFromStep';
import { thirdFormStepSchema } from '@/features/GetAQuoteFeature/components/ThirdStep/validationSchema';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Modal } from '@/components/Shared/Modal';
import { Fragment } from 'react';

export function ThirdTabStep({ setCurrentTabStep, setQuotes, setQuotesLoading }) {
  const { values } = useFormikContext<{ values: FormikValues }>();
  const pickupDate = values['pickUpDate'];

  return (
    <>
      <QuotesGrid>
        <QuotesGridContent className="grid gap-6">
          <Field
            name="shipmentDetails"
            component={ShipmentsDetails}
            pickupDate={pickupDate}
            setCurrentTabStep={setCurrentTabStep}
            setQuotes={setQuotes}
            setQuotesLoading={setQuotesLoading}
          />
        </QuotesGridContent>
        <div className="relative h-full lg:row-auto row-start-1">
          <QuoteDetails setCurrentTabStep={setCurrentTabStep} values={values} showCarrierData />
        </div>
      </QuotesGrid>
    </>
  );
}

const ShipmentsDetails = ({ pickupDate, setCurrentTabStep, setQuotes, setQuotesLoading }) => {
  const { setFieldValue, values }: any = useFormikContext();
  const parentFormikValues: any = values;

  const setParentFormikValue = setFieldValue;

  const {
    getInitialValues,
    onFormSubmit,
    locationValidationModalState,
    reRunQuoteRates,
    closeLocationValidationModal,
  } = useThirdFromStep({
    setQuotes,
    setQuotesLoading,
    setCurrentTabStep,
    setParentFormikValue,
    parentFormikValues,
  });

  return (
    <Formik
      validateOnBlur={false}
      initialValues={{
        ...getInitialValues({ parentFormikValues, pickupDate }),
      }}
      validationSchema={thirdFormStepSchema}
      onSubmit={async (values, { setFieldValue }) => {
        console.log('values', values);
        await onFormSubmit({
          values,
          setFieldValue,
        });
      }}
    >
      {({
        setValues,
        values,
        setFieldValue,
        isSubmitting,
        setFieldError,
        setFieldTouched,
        errors,
      }) => {
        console.log('values', values);
        console.log('errors', errors);
        return (
          <>
            <Form
              onKeyDown={(e) => {
                if (e.keyCode === 13 && e.target['type'] !== 'submit') {
                  e.preventDefault();
                }
              }}
            >
              <QuotesBlockSlot>
                <QuotesBlockHeader>
                  <h2 className="text-lg text-gray-900 font-semibold">Pickup time</h2>
                </QuotesBlockHeader>
                <QuotesBlockMain>
                  <div className="flex gap-2 items-center">
                    <Paragraph className="text-gray-500 font-normal text-base">
                      Pickup Date:
                    </Paragraph>
                    <div className="text-gray-900 font-bold flex gap-2 items-center">
                      {format(new Date(pickupDate), 'MMM d, yyyy')}
                      <TooltipProvider delayDuration={0}>
                        <Tooltip>
                          <TooltipTrigger asChild className="cursor-pointer">
                            <div>
                              <InfoCircleBold className="min-w-[20px] w-5 h-5" />
                            </div>
                          </TooltipTrigger>
                          <TooltipContent
                            side={
                              window?.innerWidth && window.innerWidth < 1024 ? 'bottom' : 'right'
                            }
                            className=" bg-gray-900 text-white p-3 max-w-[320px]"
                          >
                            <div className="bg-gray-900 text-white text-xs">
                              <div className="font-semibold">
                                To change the delivery date, simply click the 'Edit' button in the
                                Quote Details section.
                              </div>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                  <div className="flex gap-4 flex-col sm:flex-row mt-4 sm:mt-0">
                    <TimeInput name="timeFrom" label="From" className="w-[181px]" />

                    <TimeInput name="timeTo" label="To" className="w-[181px]" />
                  </div>
                </QuotesBlockMain>
              </QuotesBlockSlot>
              <QuotesBlockSlot>
                <QuotesBlockHeader className="flex justify-between sm:items-center flex-col sm:flex-row gap-4">
                  <h2 className="text-lg text-gray-900 font-semibold">Pickup location</h2>
                  <FormCheckbox
                    name="saveShippingFromAddress"
                    label="Save to address book"
                    checked={!!values.saveShippingFromAddress}
                    checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                    variant={'secondary'}
                    labelClassName={'text-gray-700 text-sm'}
                    disabled={values.addressFromSavedToBook}
                  />
                </QuotesBlockHeader>
                <QuotesBlockMain>
                  <div className="w-full">
                    <div className="mb-4">
                      <AddressBookAutocomplete
                        setFieldValue={setFieldValue}
                        name="companyNameFrom"
                        label="Company name"
                        selectedZipCode={values.zipCodeFrom}
                        initialState={values?.companyNameFrom}
                        setSelectedAddress={async (item) => {
                          await setValues({
                            ...values,
                            companyNameFrom: item.companyName,
                            firstNameFrom: item.firstName,
                            lastNameFrom: item.lastName,
                            emailFrom: item.email,
                            phoneFrom: item.phone,
                            address1From: item.address1,
                            address2From: item.address2,
                            cityFrom: item.city,
                            stateFrom: item.state,
                            zipCodeFrom: item.zipCode,
                            latFrom: item.lat,
                            lngFrom: item.lng,
                            countryFrom: item.country,
                            saveShippingFromAddress: false,
                            cityStateZipCodeFrom: `${item.city}, ${item.state}, ${item.zipCode}`,
                          });
                        }}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        name="firstNameFrom"
                        type="text"
                        label="First name"
                        placeholder="Enter"
                        className="mb-0"
                        data-1p-ignore
                      ></Input>
                      <Input
                        name="lastNameFrom"
                        type="text"
                        label="Last name"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>
                      <Input
                        name="emailFrom"
                        type="text"
                        label="Email"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>

                      <InputPhone
                        name="phoneFrom"
                        type="phone"
                        label="Phone"
                        placeholder="Enter your number"
                        isLargeInput={false}
                        className={'mb-0'}
                        data-1p-ignore
                      ></InputPhone>
                    </div>

                    <HorizontalLine className="my-4" />

                    <div className="grid gap-4 sm:grid-cols-3 mb-4">
                      <Input
                        name="address1From"
                        type="text"
                        label="Address 1"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>
                      {/* <AddressSuggestions
                        name="address1From"
                        label="Address 1"
                        placeholder="Enter"
                        wrapperClassName="mb-0"
                        onInputFocus={() => {
                          setFieldError('address1From', '');
                        }}
                        onChange={(value) => {
                          const { street, zipCode, state } = value;

                          setFieldValue('address1From', street);
                          setFieldValue('address2From', value?.streetAddress2 || '');

                          if (!zipCode && state) {
                            setFieldError('address1From', 'Quoted ZIP doesn’t match address');
                            setFieldTouched('address1From', true);
                            return;
                          }

                          if (zipCode && zipCode !== values.zipCodeFrom) {
                            setTimeout(() => {
                              setFieldError('address1From', 'Quoted ZIP doesn’t match address');
                              setFieldTouched('address1From', true);
                            }, 0);
                          }
                        }}
                      /> */}
                      <Input
                        name="address2From"
                        type="text"
                        label="Address 2"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>
                      <Input
                        name="cityStateZipCodeFrom"
                        type="text"
                        label="City, state, zip code"
                        className="mb-0"
                        placeholder="Enter"
                        disabled
                        data-1p-ignore
                      ></Input>
                    </div>
                  </div>
                </QuotesBlockMain>
              </QuotesBlockSlot>
              <QuotesBlockSlot>
                <QuotesBlockHeader className="flex justify-between sm:items-center flex-col sm:flex-row gap-4">
                  <h2 className="text-lg text-gray-900 font-semibold">Delivery location</h2>
                  <FormCheckbox
                    name="saveShippingToAddress"
                    label="Save to address book"
                    checked={!!values.saveShippingToAddress}
                    checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                    variant={'secondary'}
                    labelClassName={'text-gray-700 text-sm'}
                    disabled={values.addressToSavedToBook}
                  />
                </QuotesBlockHeader>
                <QuotesBlockMain>
                  <div className="w-full">
                    <div className="mb-4">
                      <AddressBookAutocomplete
                        setFieldValue={setFieldValue}
                        name="companyNameTo"
                        label="Company name"
                        selectedZipCode={values.zipCodeTo}
                        initialState={values?.companyNameTo}
                        setSelectedAddress={(item) => {
                          setValues({
                            ...values,
                            companyNameTo: item.companyName,
                            firstNameTo: item.firstName,
                            lastNameTo: item.lastName,
                            emailTo: item.email,
                            phoneTo: item.phone,
                            address1To: item.address1,
                            address2To: item.address2,
                            cityTo: item.city,
                            stateTo: item.state,
                            zipCodeTo: item.zipCode,
                            latTo: item.lat,
                            lngTo: item.lng,
                            countryTo: item.country,
                            saveShippingToAddress: false,
                            cityStateZipCodeTo: `${item.city}, ${item.state}, ${item.zipCode}`,
                          });
                        }}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        name="firstNameTo"
                        type="text"
                        label="First name"
                        placeholder="Enter"
                        className="mb-0"
                        data-1p-ignore
                      ></Input>
                      <Input
                        name="lastNameTo"
                        type="text"
                        label="Last name"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>
                      <Input
                        name="emailTo"
                        type="text"
                        label="Email"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>

                      <InputPhone
                        name="phoneTo"
                        type="phone"
                        label="Phone"
                        placeholder="Enter your number"
                        isLargeInput={false}
                        className={'mb-0'}
                        data-1p-ignore
                      ></InputPhone>
                    </div>

                    <HorizontalLine className="my-4" />

                    <div className="grid gap-4 sm:grid-cols-3 mb-4">
                      {/* <AddressSuggestions
                        name="address1To"
                        label="Address 1"
                        placeholder="Enter"
                        wrapperClassName="mb-0"
                        onInputFocus={() => {
                          setFieldError('address1To', '');
                        }}
                        onChange={(value) => {
                          const { street, zipCode, state } = value;
                          setFieldValue('address1To', street);
                          setFieldValue('address2To', value?.streetAddress2 || '');
                          if (!zipCode && state) {
                            setFieldError('address1To', 'Quoted ZIP doesn’t match address');
                            setFieldTouched('address2To', true);
                            return;
                          }
                          if (zipCode && zipCode !== values.zipCodeTo) {
                            setTimeout(() => {
                              setFieldError('address1To', 'Quoted ZIP doesn’t match address');
                              setFieldTouched('address1To', true);
                            }, 0);
                          }
                        }}
                      /> */}

                      <Input
                        name="address1To"
                        type="text"
                        label="Address 1"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>
                      <Input
                        name="address2To"
                        type="text"
                        label="Address 2"
                        className="mb-0"
                        placeholder="Enter"
                        data-1p-ignore
                      ></Input>
                      <Input
                        name="cityStateZipCodeTo"
                        type="text"
                        label="City, state, zip code"
                        className="mb-0"
                        placeholder="Enter"
                        disabled
                        data-1p-ignore
                      ></Input>
                    </div>
                  </div>
                </QuotesBlockMain>
              </QuotesBlockSlot>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="tertiary"
                  className="flex gap-2 w-[200px]"
                  isLoading={isSubmitting}
                  disabled={isSubmitting}
                >
                  Next <ArrowNarrowRight className="w-5 h-5 text-white" />
                </Button>
              </div>
            </Form>
            <AddressValidationModal
              modalState={locationValidationModalState}
              onConfirm={reRunQuoteRates}
              onCancel={closeLocationValidationModal}
            />
          </>
        );
      }}
    </Formik>
  );
};

const AddressValidationModal = ({
  modalState,
  onConfirm,
  onCancel,
}: {
  modalState: LocationModalState;
  onConfirm: () => void;
  onCancel: () => void;
}) => {
  return (
    <Modal
      modalState={modalState.state}
      className="sm:w-[600px] w-[320px]"
      isLoading={false}
      showCloseIcon={false}
      onCloseModal={() => {}}
    >
      <>
        <div className="flex flex-col gap-2">
          <div className="w-12 h-12  bg-warning-100 rounded-[28px] border-8 border-warning-50 justify-center items-center inline-flex">
            <MapPinX className="w-6 h-6 relative flex-col justify-start items-start flex text-warning-500" />
          </div>
          <div className="flex flex-col gap-1">
            <HeadingH4>Location validation</HeadingH4>
            <Paragraph className="text-sm mb-2">
              Our location validation algorithm has determined that your shipment requires
              additional accessorials:
            </Paragraph>
            <Paragraph className="text-sm mb-0.5">
              {modalState.data?.pickUpItems?.length ? (
                <>
                  Pick-up location:{' '}
                  {modalState.data.pickUpItems.map((item, index) => (
                    <Fragment key={index}>
                      <strong>{item}</strong>
                      {index !== modalState.data?.pickUpItems.length &&
                      modalState.data.pickUpItems.length > index + 1
                        ? ' and '
                        : ''}
                    </Fragment>
                  ))}
                </>
              ) : (
                ''
              )}
            </Paragraph>
            <Paragraph className="text-sm mb-2">
              {modalState.data?.dropOffItems?.length ? (
                <>
                  Drop-off location:{' '}
                  {modalState.data.dropOffItems.map((item, index) => (
                    <Fragment key={index}>
                      <strong>{item}</strong>
                      {index !== modalState.data?.dropOffItems.length &&
                      modalState.data.dropOffItems.length > index + 1
                        ? ' and '
                        : ''}
                    </Fragment>
                  ))}
                </>
              ) : (
                ''
              )}
            </Paragraph>
            <Paragraph className="text-sm">
              Press OK to re-quote with additional accessorial charges, or CANCEL to cancel this
              shipment.
            </Paragraph>
          </div>
        </div>
        <div className="w-full mt-8 flex justify-between gap-3">
          <Button variant={'secondary'} className="w-full" onClick={onCancel}>
            CANCEL
          </Button>
          <Button className="w-full" variant={'tertiary'} onClick={onConfirm}>
            OK
          </Button>
        </div>
      </>
    </Modal>
  );
};
