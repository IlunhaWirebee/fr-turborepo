import { Modal } from '@/components/Shared/Modal';
import { Form, Formik } from 'formik';
import { Users_01 } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Input } from '@/components/Shared/Input';
import { FormSelect } from '@/components/Shared/Select';
import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { ManageUserFormValues, ManageUserModalProps } from '@/@types/dashboard';

const VALIDATION_RULES = {
  email: /^[\w+]+([-.+']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/,
  lang: /^[^\u0400-\u04FF]*$/,
};

export const UserModal = ({
  modalState,
  setModalState,
  userData,
  handleSubmit,
  isLoading,
  isUpdate,
}: ManageUserModalProps) => {
  const initialValues: ManageUserFormValues = userData
    ? userData
    : { firstName: '', lastName: '', email: '', role: '' };

  return (
    <>
      <Modal
        modalState={modalState}
        className="p-6 items-start sm:w-[400px] max-w-[400px] w-[90vw]  min-w-[330px]"
        closeIconClassName="top-[26px] right-[26px] w-6 h-6"
        onCloseModal={() => {
          setModalState(false);
        }}
      >
        <Formik
          initialValues={initialValues}
          validateOnBlur={false}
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
            role: Yup.string().required('Required'),
          })}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue, values, isSubmitting }) => {
            return (
              <>
                <div className="flex gap-4 pb-5">
                  <div className="w-12 h-12 p-3 bg-white rounded-[10px] shadow border border-gray-200 justify-center items-center flex">
                    <Users_01 className="w-6 h-6 text-gray-700" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <HeadingH4>Manage users</HeadingH4>
                    <Paragraph className="text-sm">Easily add or edit user profiles.</Paragraph>
                  </div>
                </div>
                <div className="w-full">
                  <Form>
                    <Input
                      name="firstName"
                      type="text"
                      label="First name*"
                      placeholder="Enter"
                      className="mb-3"
                      data-1p-ignore
                    ></Input>
                    <Input
                      name="lastName"
                      type="text"
                      label="Last name*"
                      className="mb-3"
                      placeholder="Enter"
                      data-1p-ignore
                    ></Input>

                    <Input
                      name="email"
                      type="text"
                      label="Email*"
                      className="mb-3"
                      placeholder="you@example.com"
                      data-1p-ignore
                      disabled={isUpdate}
                    ></Input>
                    <FormSelect
                      values={[
                        { label: 'Admin', value: 'admin' },
                        { label: 'User', value: 'user' },
                      ]}
                      onChange={(name, value) => {
                        setFieldValue('role', value);
                      }}
                      name="role"
                      placeholder={'Select role'}
                      value={values.role || undefined}
                      label="Role*"
                      labelClassName={'text-gray-700 font-semibold'}
                      selectContentClassName="z-[101]"
                      className="mb-0 z-[200] text-gray-700"
                    ></FormSelect>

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
                        Save
                      </Button>
                    </div>
                  </Form>
                </div>
              </>
            );
          }}
        </Formik>
      </Modal>
    </>
  );
};
