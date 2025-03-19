import { Modal } from '@/components/Shared/Modal';
import { RadioBoxClassic } from '@/components/Shared/RadioBoxGroup';
import { Form, Formik, useFormikContext } from 'formik';
import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { Truck } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Input } from '@/components/Shared/Input';
import { FormSelect } from '@/components/Shared/Select';

export const InsuranceModal = ({ modalState, setModalState, setCurrentTabStep }) => {
  const parentFormikContext: any = useFormikContext();
  const isLoading = false;

  return (
    <Modal
      onCloseModal={() => setModalState(false)}
      className="w-[90vw] max-w-[400px]  h-[98vh] sm:h-auto overflow-y-auto"
      modalState={modalState}
    >
      <Formik
        initialValues={{
          insurance: '',
          declaredValueCondition: undefined,
          declaredValue: '',
        }}
        validateOnBlur={false}
        validationSchema={Yup.object({
          insurance: Yup.string().required('Required'),
        })}
        onSubmit={async (values, { setSubmitting, setFieldError, setFieldTouched }) => {
          if (values.insurance === 'withInsurance' && !values.declaredValueCondition) {
            setFieldError('declaredValueCondition', 'Required');
            setFieldTouched('declaredValueCondition', true);
            return;
          }

          if (
            values.insurance === 'withInsurance' &&
            values?.declaredValueCondition === 'new' &&
            !values.declaredValue
          ) {
            setFieldError('declaredValue', 'Required');
            setFieldTouched('declaredValue', true);
            return;
          }
          parentFormikContext.setFieldValue('insuranceData', values);

          parentFormikContext.setFieldValue('shipmentDetails', {
            ...parentFormikContext.values.shipmentDetails,
            zipCodeFrom: parentFormikContext.values.originZip,
            stateFrom: parentFormikContext.values.originState,
            cityFrom: parentFormikContext.values.originCity,
            zipCodeTo: parentFormikContext.values.destinationZip,
            stateTo: parentFormikContext.values.destinationState,
            cityTo: parentFormikContext.values.destinationCity,
            latTo: parentFormikContext.values.destinationPositions.lat,
            lngTo: parentFormikContext.values.destinationPositions.lng,
            latFrom: parentFormikContext.values.originPositions.lat,
            lngFrom: parentFormikContext.values.originPositions.lng,
          });

          setCurrentTabStep(3);
          setSubmitting(false);
          scrollTo(0, 0);
        }}
      >
        {({ setFieldValue, values, isSubmitting, setSubmitting, errors }) => {
          return (
            <>
              <div className="flex flex-col gap-4 pb-4 pt-6 sm:pt-0">
                <div className="w-12 h-12  bg-success-100 rounded-[28px] border-8 border-success-50 justify-center items-center inline-flex">
                  <Truck className="w-6 h-6 relative flex-col justify-start items-start flex text-success-600" />
                </div>
                <div className="flex flex-col gap-1">
                  <HeadingH4>
                    Do you want to by saplemental insurance coverage for your a freight?
                  </HeadingH4>
                  <Paragraph className="text-sm">
                    Our comprehensive insurance coverage buy peace of mind, offering financial
                    security and reassurance throughout the shipping process.
                  </Paragraph>
                </div>
              </div>
              <div className="w-full">
                <Form>
                  <div className="flex flex-col gap-3 mb-5">
                    <RadioBoxClassic
                      name="insurance"
                      title="Yes, with insurance"
                      value={'withInsurance'}
                    />
                    <RadioBoxClassic
                      name="insurance"
                      title="No, without insurance"
                      value={'withoutInsurance'}
                    />
                  </div>
                  {errors?.insurance && (
                    <div className={'mt-1 text-sm text-error-500 text-left'}>
                      {errors.insurance}
                    </div>
                  )}

                  {values.insurance === 'withInsurance' && (
                    <div className="w-full p-6 pt-5 rounded-xl border border-gray-300">
                      <div className="text-base font-semibold text-gray-900 mb-5">
                        Declared value
                      </div>
                      <div className="flex flex-col gap-4">
                        <FormSelect
                          name="declaredValueCondition"
                          values={[
                            { label: 'Used', value: 'used' },
                            { label: 'New', value: 'new' },
                          ]}
                          placeholder={'Select'}
                          onChange={(name, value) => {
                            setFieldValue('declaredValueCondition', value);
                          }}
                          label="Condition"
                          labelClassName={'text-gray-700'}
                          selectContentClassName="z-[101]"
                          className="mb-0 z-[200] text-gray-900"
                        ></FormSelect>
                        {values.declaredValueCondition === 'new' && (
                          <div className="relative">
                            <Input
                              name="declaredValue"
                              type="number"
                              placeholder="Declared Value"
                              errorIconClassName="right-14"
                              inputClassName={'pr-[58px]'}
                              className="mb-0  relative after:content-['USD'] after:absolute after:w-[58px] after:px-3 after:py-2 after:right-0 after:top-[1px]"
                              data-1p-ignore
                            ></Input>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="w-full mt-8 flex justify-between gap-3">
                    <Button
                      variant={'tertiary-gray'}
                      className="w-full"
                      onClick={() => {
                        setModalState(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant={'tertiary'}
                      className="w-full"
                      type="submit"
                      disabled={isLoading}
                      isLoading={isSubmitting}
                    >
                      Next
                    </Button>
                  </div>
                </Form>
              </div>
            </>
          );
        }}
      </Formik>
    </Modal>
  );
};
