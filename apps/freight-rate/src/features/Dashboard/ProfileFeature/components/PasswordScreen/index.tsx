import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { Form, Formik } from 'formik';
import { Input } from '@/components/Shared/Input';

import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { VALIDATION_RULES } from '@/lib/validations';
import { InputGroup, InputGroupBody, InputGroupLabel } from '@/components/Dashboard/InputGroup';
import { useState } from 'react';
import { useProfileResetPassword } from '@/hooks/useProfileResetPassword';

export const PasswordScreen = () => {
  const { resetPassword } = useProfileResetPassword();
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Formik
      initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
      validationSchema={Yup.object({
        currentPassword: Yup.string().required('Required'),
        newPassword: Yup.string()
          .min(
            8,
            `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
          )
          .matches(
            VALIDATION_RULES.passwordWithoutSpecialChar,
            `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
          )
          .required(
            `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
          ),
        confirmPassword: Yup.string()
          .oneOf([Yup.ref('newPassword'), undefined], 'Passwords must match')
          .required('Required'),
      })}
      onSubmit={async (values, { setFieldError }) => {
        setIsLoading(true);
        const response = await resetPassword({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        });
        if (response?.error && response.fieldName == 'currentPassword') {
          setFieldError('currentPassword', 'Current password is incorrect');
        }
        setIsLoading(false);
      }}
    >
      {({ isSubmitting, errors, touched }) => {
        return (
          <Form>
            <div className="w-full flex flex-col gap-5 mt-12">
              <InputGroup>
                <InputGroupLabel>Password</InputGroupLabel>
                <InputGroupBody className="flex flex-col gap-5">
                  <Input
                    name="currentPassword"
                    placeholder="••••••••"
                    type="password"
                    label="Current Password"
                    className="mb-0"
                    inputClassName={'bg-white'}
                    showPasswordEye
                  ></Input>
                  <div>
                    <Input
                      name="newPassword"
                      placeholder="••••••••"
                      type="password"
                      label="New Password"
                      className="mb-0"
                      inputClassName={'bg-white'}
                      showPasswordEye
                    ></Input>
                  </div>

                  <Input
                    name="confirmPassword"
                    placeholder="••••••••"
                    type="password"
                    label="Confirm Password"
                    className="mb-0"
                    inputClassName={'bg-white'}
                    showPasswordEye
                  ></Input>
                </InputGroupBody>
              </InputGroup>

              <HorizontalLine />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className=""
                  variant={'tertiary'}
                  disabled={isSubmitting}
                  isLoading={isLoading}
                >
                  Update password
                </Button>
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};
