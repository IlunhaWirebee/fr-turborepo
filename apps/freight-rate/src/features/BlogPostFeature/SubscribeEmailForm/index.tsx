import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { InputLarge } from '@/components/Shared/InputLarge';
import { VALIDATION_RULES } from '@/lib/validations';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Button } from '@/components/Shared/Button';

export const SubscribeEmailForm = () => {
  return (
    <Formik
      initialValues={{ email: '' }}
      onSubmit={() => {}}
      validationSchema={Yup.object({
        email: Yup.string()
          .email('Invalid email address')
          .required('Required')
          .matches(VALIDATION_RULES.email, 'Invalid email address'),
      })}
    >
      {({ isSubmitting, setFieldValue }) => {
        return (
          <Form className="flex flex-col justify-between gap-4">
            <Paragraph className="font-semibold text-freight-rate-primary-600">
              Subscribe to our newsletter
            </Paragraph>
            <InputLarge
              type="email"
              name="email"
              className="mb-0"
              inputClassName="pr-6"
              data-1p-ignore
              placeholder="Enter your email"
            ></InputLarge>
            <Button variant={'tertiary'} size={'md'} disabled={isSubmitting} type="submit">
              Subscribe
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
};
