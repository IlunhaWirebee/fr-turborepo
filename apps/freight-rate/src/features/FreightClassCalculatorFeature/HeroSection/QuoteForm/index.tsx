import { Form, Formik } from 'formik';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { LineItemSingleForm } from '@/components/Dashboard/LineItemSingleForm';
import { inLbFormWeightUnitsValue } from '@/components/LineItems/Constants';
import { FREIGHT_CLASS_FEATURES_SECTION_ID } from '@/features/FreightClassCalculatorFeature/FreightClassFeatures';
import { scrollToSection } from '@/lib/helpers';

const QuoteForm = () => {
  const router = useRouter();
  const [isLoading, setLoading] = useState<boolean>(false);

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
            units: inLbFormWeightUnitsValue,

            weight: '',
            quantity: '',
            packaging: undefined,
            length: '',
            width: '',
            height: '',
            freightClass: undefined,
            hazardousMaterials: false,
            UNNumber: '',
            packingGroup: undefined,
          }}
          validationSchema={Yup.object({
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
          onSubmit={async (values, { setFieldError }) => {
            setLoading(true);

            scrollToSection(FREIGHT_CLASS_FEATURES_SECTION_ID, 40);
            router
              .push(
                {
                  pathname: `/freight-class-calculator`,
                  query: { ...values },
                },
                undefined,
                { shallow: false, scroll: false },
              )
              .then(() => {
                setLoading(false);
              });
          }}
        >
          {() => {
            return (
              <div className="">
                <Form>
                  <LineItemSingleForm
                    hideFirstLineInputs
                    handleHeaderWidth={handleHeaderWidth}
                    submitBtn={
                      <Button
                        variant="primary-indigo"
                        className="w-full text-[16px] font-semibold h-[44px] md:max-w-[240px]"
                        type="submit"
                      >
                        Start Quote
                      </Button>
                    }
                  />
                </Form>
              </div>
            );
          }}
        </Formik>
      </div>
    </>
  );
};

export default QuoteForm;
