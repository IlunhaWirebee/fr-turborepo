import { useGetProfileData } from '@/hooks/useGetProfileData';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { VALIDATION_RULES } from '@/lib/validations';
import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { Form, Formik } from 'formik';
import { Input } from '@/components/Shared/Input';
import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { InputGroup, InputGroupBody, InputGroupLabel } from '@/components/Dashboard/InputGroup';
import { useUpdateProfileInfo } from '@/hooks/useUpdateProfileInfo';
import { notificationOptions } from '@/constants/dashboard';
import { userState } from '@/states/user';
import { useRecoilValue } from 'recoil';
import { useUpdateContactData } from '@/hooks/useUpdateContactData';

export const PersonalDetailsScreen = () => {
  const { isLoading, initialValues } = useGetProfileData();
  const { updateProfileInfo } = useUpdateProfileInfo();
  const { updateCompanyName } = useUpdateContactData();
  const { user } = useRecoilValue(userState);
  return (
    <Formik
      validateOnBlur={false}
      enableReinitialize={true}
      initialValues={initialValues}
      validationSchema={Yup.object({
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
      })}
      onSubmit={async (values) => {
        const isIndividualUser = user?.isIndividualUser === 'true';
        const isMainUser = user?.isMainUser === 'true';

        await updateProfileInfo(values);
        if (isIndividualUser && isMainUser) {
          updateCompanyName(`${values.firstName} ${values.lastName}`);
        }
      }}
    >
      {({ isSubmitting, values, setFieldValue }) => {
        return (
          <Form>
            <div className="w-full flex flex-col gap-5 mt-12">
              <InputGroup>
                <InputGroupLabel>Name</InputGroupLabel>
                <InputGroupBody>
                  <Input
                    name="firstName"
                    type="text"
                    label="First name*"
                    inputClassName={'pr-6 bg-white'}
                    className="mb-4"
                    data-1p-ignore
                    isLoading={isLoading}
                  ></Input>
                  <Input
                    name="lastName"
                    type="text"
                    label="Last name*"
                    inputClassName={'pr-6 bg-white'}
                    className="mb-0"
                    data-1p-ignore
                    isLoading={isLoading}
                  ></Input>
                </InputGroupBody>
              </InputGroup>

              <HorizontalLine />
              <InputGroup>
                <InputGroupLabel>Email</InputGroupLabel>
                <InputGroupBody>
                  <Input
                    name="email"
                    type="email"
                    label="Email*"
                    className="mb-0"
                    inputClassName={'bg-white'}
                    data-1p-ignore
                    disabled={true}
                    isLoading={isLoading}
                  ></Input>
                </InputGroupBody>
              </InputGroup>

              <HorizontalLine />
              <InputGroup>
                <InputGroupLabel>Notification</InputGroupLabel>
                <InputGroupBody>
                  <div className="flex flex-col gap-4">
                    {notificationOptions.map((option, index) => {
                      return (
                        <FormCheckbox
                          key={index}
                          onChange={(event) => {
                            const activeNotificationsValue = option.value;

                            if (event) {
                              setFieldValue('notification', [
                                ...values.notification,
                                activeNotificationsValue,
                              ]);
                              return;
                            }

                            const newNotifications: string[] = values.notification.filter(
                              (item) => item !== option.value,
                            );
                            setFieldValue('notification', [...newNotifications]);
                            return false;
                          }}
                          isLoading={isLoading}
                          name={option.value}
                          id={option.value}
                          variant={'secondary'}
                          label={option.label}
                          checked={values.notification.includes(option.value)}
                          className="bg-white"
                          labelClassName="text-gray-700 text-sm font-medium"
                          checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                        />
                      );
                    })}
                  </div>
                </InputGroupBody>
              </InputGroup>

              <HorizontalLine />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className=""
                  variant={'tertiary'}
                  disabled={isSubmitting || isLoading}
                  isLoading={isSubmitting}
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};
