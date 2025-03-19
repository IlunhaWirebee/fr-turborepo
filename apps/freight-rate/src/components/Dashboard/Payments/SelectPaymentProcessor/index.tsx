import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Button } from '@/components/Shared/Button';
import { Form, Formik } from 'formik';
import { RadioBox } from '@/components/Shared/RadioBox';

import { CreditCardIcon } from 'lucide-react';
import Image from 'next/image';
import StripeImage from '../../../../../public/assets/images/Stripe_wordmark.svg';
import { DWOLLA, STRIPE } from '@/constants/dwolla';
import { Bank } from '@/components/Shared/Icons';

export const SelectPaymentProcessor = ({ setStep, setPaymentProcessor }) => {
  return (
    <>
      <div className="flex gap-4 pb-6">
        <div className="flex items-center">
          <HeadingH4>Add new payment method</HeadingH4>
        </div>
      </div>
      <div className="relative w-full">
        <Formik
          initialValues={{ paymentProcessor: DWOLLA }}
          onSubmit={(values) => {
            setStep(2);
            setPaymentProcessor(values.paymentProcessor);
          }}
        >
          <Form className="pb-6">
            <div className="grid gap-4 grid-rows-[auto] grid-cols-1 mb-4 w-full">
              <RadioBox name="paymentProcessor" value={DWOLLA} title="ACH payment method">
                <div className="flex gap-4">
                  <Bank className="w-6 h-6 text-gray-700" />
                  Add your bank account
                </div>
              </RadioBox>
              <RadioBox
                name="paymentProcessor"
                value={STRIPE}
                title={
                  <div className="flex items-center">
                    <Image
                      src={StripeImage}
                      alt="stripe image"
                      className="w-[53px] relative -bottom-[0.5px]"
                    />{' '}
                    payment method
                  </div>
                }
              >
                <div className="flex gap-4">
                  <CreditCardIcon className="w-6 h-6 text-gray-700" /> Add your card
                </div>
              </RadioBox>
            </div>
            <Button variant={'tertiary'} className="w-full" type="submit">
              Next
            </Button>
          </Form>
        </Formik>
      </div>
    </>
  );
};
