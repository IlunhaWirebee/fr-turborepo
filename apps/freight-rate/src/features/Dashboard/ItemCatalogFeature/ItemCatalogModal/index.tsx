import { Modal } from '@/components/Shared/Modal';
import { Form, Formik } from 'formik';
import { CheckDone } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { FormSelect } from '@/components/Shared/Select';
import { unitsList } from '@/components/LineItems/Constants';
import { LineItemSingleForm } from '@/components/Dashboard/LineItemSingleForm';

export const ItemCatalogModal = ({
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
      className="p-0 items-start max-w-[980px] w-[90vw] min-w-[330px]  h-[90vh] md:h-auto overflow-y-auto"
    >
      <Formik
        initialValues={initialValues}
        validationSchema={Yup.object({
          units: Yup.string().required('Required'),
          itemDescription: Yup.string().required('Required').max(255, 'Description too long'),
          weight: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          quantity: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          packaging: Yup.string().required('Required'),
          length: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          width: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          height: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          freightClass: Yup.number().required('Required'),
        })}
        onSubmit={onSubmit}
      >
        {({ setFieldValue, handleBlur, setFieldError, isSubmitting }) => {
          return (
            <div className="h-full md:h-auto">
              <div className="p-6 pb-0 border-b border-gray-200 w-full">
                <div className="flex gap-4 pb-5">
                  <div className="w-12 h-12 p-3 bg-white rounded-[10px] shadow border border-gray-200 justify-center items-center flex">
                    <CheckDone className="w-6 h-6 text-gray-700" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <HeadingH4>Manage item</HeadingH4>
                    <Paragraph className="text-sm">
                      Simplify your item information management effortlessly.
                    </Paragraph>
                  </div>
                </div>
                <div className="py-5 flex items-center gap-6">
                  <HeadingH4>Items</HeadingH4>
                  <FormSelect
                    name="units"
                    values={unitsList}
                    disabled
                    placeholder="Units"
                    className="sm:w-[245px] w-[180px] mb-0"
                    labelInsideItemText="Units"
                    selectValueClassName="text-gray-900"
                    selectContentClassName="z-[101]"
                  />
                </div>
              </div>
              <div className="w-full p-6 pt-5">
                <Form>
                  <LineItemSingleForm />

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
                      type="submit"
                      isLoading={isLoading}
                      disabled={isLoading || isSubmitting}
                    >
                      Save
                    </Button>
                  </div>
                </Form>
              </div>
            </div>
          );
        }}
      </Formik>
    </Modal>
  );
};
