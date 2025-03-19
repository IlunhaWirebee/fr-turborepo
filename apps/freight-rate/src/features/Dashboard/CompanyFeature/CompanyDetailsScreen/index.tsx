import { Form, Formik } from 'formik';
import { Input } from '@/components/Shared/Input';
import { Button } from '@/components/Shared/Button';
import * as Yup from 'yup';
import { VALIDATION_RULES, phoneNumberValidation } from '@/lib/validations';
import { InputLarge } from '@/components/Shared/InputLarge';
import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { Paragraph } from '@/components/Typography/Paragraph';
import { useRecoilValue } from 'recoil';
import { scrollToSection } from '@/lib/helpers';
import { generalConstants } from '@/constants/general';
import { InputGroup, InputGroupBody, InputGroupLabel } from '@/components/Dashboard/InputGroup';
import { CompanyAvatar } from '@/components/Dashboard/Avatar';
import { useGetCompanyData } from '@/hooks/useGetCompanyData';
import { useUpdateContactData } from '@/hooks/useUpdateContactData';
import { userState } from '@/states/user';
import { cn } from '@/lib/utils';
import { InputPhone } from '@/components/Shared/InputPhone';
import { Label } from '@/components/Shared/Label';
import { PlacesAutocomplete } from '@/components/PlacesAutocomplete';
import { useLoadScript } from '@react-google-maps/api';
export const CompanyDetailsScreen = () => {
  const { user } = useRecoilValue(userState);

  const { isLoading, initialValues } = useGetCompanyData();
  const { updateContactData, updateCompanyLogo, deleteCompanyLogo, getAccountingProfileData } =
    useUpdateContactData();
  const { accountingProfileData } = getAccountingProfileData();
  useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: ['places'],
  });

  const IMAGE_MAX_SIZE = 500000; // 500KB

  const validateImage = (image?: File | any) => {
    if (image && image.size > IMAGE_MAX_SIZE) {
      return false;
    }
    return true;
  };

  return (
    <>
      <Formik
        validateOnBlur={false}
        enableReinitialize={true}
        initialValues={initialValues}
        validationSchema={Yup.object({
          companyName: Yup.string()
            .required('Required')
            .min(3, 'Company name must be no greater than 50 and at least 3 characters long')
            .max(50, 'Company name must be no greater than 50 and at least 3 characters long')
            .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),
          officeNumber: Yup.string().test(
            'officeNumber',
            'Please enter valid office number',
            phoneNumberValidation,
          ),
          email: Yup.string()
            .email('Invalid email address')
            .required('Required')
            .matches(VALIDATION_RULES.email, 'Invalid email address'),
          mobileNumber: Yup.string()
            .required('Required')
            .test('mobileNumber', 'Please enter valid mobile number', phoneNumberValidation),
          fax: Yup.string().test('fax', 'Please enter valid fax number', phoneNumberValidation),
          website: Yup.string().matches(VALIDATION_RULES.urlWithoutHttps, 'Please enter valid url'),
        })}
        onSubmit={async (values) => {
          await updateContactData(values, accountingProfileData);

          scrollToSection(generalConstants.dashboardSlotSectionId);
        }}
      >
        {({ isSubmitting, setFieldValue, values, errors, setFieldError }) => {
          return (
            <Form>
              <div className="w-full flex flex-col gap-5 mt-12">
                {user?.isIndividualUser !== 'true' && (
                  <>
                    <InputGroup>
                      <InputGroupLabel>Company information</InputGroupLabel>
                      <InputGroupBody>
                        <Input
                          name="companyName"
                          type="text"
                          label="Company name*"
                          inputClassName={'pr-6 bg-white'}
                          placeholder="Enter"
                          className="mb-4"
                          data-1p-ignore
                          isLoading={isLoading}
                          disabled={user?.isAdminUser === 'false'}
                        ></Input>
                      </InputGroupBody>
                    </InputGroup>
                    <HorizontalLine />
                    <InputGroup>
                      <InputGroupLabel hideLabelInMobile={false}>
                        <div>Company logo</div>
                        <Paragraph className="text-sm">
                          This will be displayed on your profile.
                        </Paragraph>
                      </InputGroupLabel>
                      <InputGroupBody>
                        <div className="flex-1 max-w-[512px] flex justify-between">
                          <CompanyAvatar
                            imageUploadedUrl={values?.avatar}
                            isLoading={isLoading}
                            companyName={initialValues?.companyName}
                          />

                          <div className="flex gap-4 items-start">
                            {values?.avatar && (
                              <button
                                disabled={user?.isAdminUser === 'false'}
                                className="hover:opacity-70 appearance-none p-0 bg-transparent text-sm text-gray-600 font-semibold"
                                onClick={async (event) => {
                                  event.preventDefault();
                                  if (!values?.avatar) {
                                    return;
                                  }
                                  await deleteCompanyLogo(initialValues?.companyId);
                                  setFieldValue('avatar', '');
                                }}
                              >
                                Delete
                              </button>
                            )}

                            <input
                              name="avatar"
                              type="file"
                              id="avatar"
                              disabled={user?.isAdminUser === 'false'}
                              accept="image/png, image/jpeg, .svg"
                              onChange={(event: any) => {
                                if (event.target.files.length > 0) {
                                  const file = event.target.files[0];
                                  const result = validateImage(file);

                                  if (!result) {
                                    setFieldError(
                                      'avatar',
                                      'File size too large. Max size is 500KB',
                                    );
                                    return;
                                  }

                                  const fileReader = new FileReader();

                                  fileReader.onload = async () => {
                                    if (fileReader.readyState === 2) {
                                      await updateCompanyLogo(
                                        fileReader.result as string,
                                        initialValues?.companyId,
                                      );
                                      setFieldValue('avatar', fileReader.result);
                                      event.target.value = '';
                                    }
                                  };
                                  fileReader.readAsDataURL(file);
                                }
                              }}
                              className="hidden"
                            ></input>
                            <label
                              htmlFor="avatar"
                              className={cn(
                                'text-sm text-golden-700 font-semibold hover:opacity-70 cursor-pointer',
                                user?.isAdminUser === 'false' && 'cursor-not-allowed opacity',
                              )}
                            >
                              Upload
                            </label>
                          </div>
                        </div>
                        {errors['avatar'] && (
                          <div className={'mt-1 text-sm text-error-500 text-left'}>
                            {errors['avatar'] as string}
                          </div>
                        )}
                      </InputGroupBody>
                    </InputGroup>
                    <HorizontalLine />
                  </>
                )}

                <InputGroup>
                  <InputGroupLabel>Invoice address</InputGroupLabel>
                  <InputGroupBody>
                    <Input
                      name="address1"
                      type="text"
                      label="Address 1"
                      className="mb-4"
                      placeholder="Enter"
                      inputClassName={'pr-6 bg-white'}
                      data-1p-ignore
                      isLoading={isLoading}
                      disabled={user?.isAdminUser === 'false'}
                    ></Input>
                    <Input
                      name="address2"
                      type="text"
                      label="Address 2"
                      className="mb-4"
                      placeholder="Enter"
                      inputClassName={'pr-6 bg-white'}
                      data-1p-ignore
                      isLoading={isLoading}
                      disabled={user?.isAdminUser === 'false'}
                    ></Input>

                    <PlacesAutocomplete
                      className="mb-4"
                      setSelected={async (data: any) => {
                        const { zipCode, state, country, city, lng, lat } = data;
                        setFieldValue('zipCode', zipCode);
                        setFieldValue('state', state);
                        setFieldValue('city', city);
                      }}
                      onClear={() => {
                        setFieldValue('zipCode', '');
                        setFieldValue('state', '');
                        setFieldValue('city', '');
                      }}
                      label={'City, state, zip code'}
                      name={'cityStateZipCode'}
                      placeholder="Enter"
                      inputClassName="pr-6 bg-white"
                      disabled={user?.isAdminUser === 'false'}
                      isInputValueLoading={isLoading}
                      clearIconClassName={user?.isAdminUser === 'false' ? 'hidden' : ''}
                      labelClassName={
                        'text-gray-700 font-medium focus-visible:ring-transparent ring-offset-transparent focus-visible:border-gray-300'
                      }
                    ></PlacesAutocomplete>
                  </InputGroupBody>
                </InputGroup>
                <HorizontalLine />
                <InputGroup>
                  <InputGroupLabel>Contact information</InputGroupLabel>

                  <InputGroupBody>
                    <InputPhone
                      name="officeNumber"
                      type="text"
                      label="Office number"
                      placeholder="Enter your number"
                      isLargeInput={false}
                      className={'mb-4'}
                      data-1p-ignore
                      isLoading={isLoading}
                      disabled={user?.isAdminUser === 'false'}
                    ></InputPhone>
                    <InputPhone
                      name="mobileNumber"
                      label="Mobile number*"
                      placeholder="Enter your number"
                      isLargeInput={false}
                      className="mb-4"
                      data-1p-ignore
                      disabled={user?.isAdminUser === 'false'}
                      isLoading={isLoading}
                    ></InputPhone>
                    <InputPhone
                      name="fax"
                      type="text"
                      label="Fax"
                      placeholder="Enter your number"
                      isLargeInput={false}
                      className="mb-4"
                      data-1p-ignore
                      disabled={user?.isAdminUser === 'false'}
                      isLoading={isLoading}
                    ></InputPhone>
                    <Input
                      name="email"
                      type="email"
                      label="Email*"
                      className="mb-4"
                      inputClassName={'bg-white'}
                      placeholder="you@example.com"
                      data-1p-ignore
                      isLoading={isLoading}
                      disabled={user?.isAdminUser === 'false'}
                    ></Input>
                    <div>
                      <Label htmlFor="website" className="mb-2 block">
                        Website
                      </Label>

                      <div className="relative">
                        <div className="absolute z-10 top-0 left-0 w-[73px] h-11 pl-3.5 pr-3 py-2.5 border-r border-gray-300 justify-start items-center inline-flex">
                          <div className="text-gray-600 text-base font-normal leading-normal">
                            http://
                          </div>
                        </div>
                        <InputLarge
                          name="website"
                          type="text"
                          inputClassName={'pr-6 bg-white pl-[87px]'}
                          placeholder="www.example.com"
                          className="mb-0"
                          data-1p-ignore
                          isLoading={isLoading}
                          disabled={user?.isAdminUser === 'false'}
                        ></InputLarge>
                      </div>
                    </div>
                  </InputGroupBody>
                </InputGroup>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    className=""
                    variant={'tertiary'}
                    disabled={isSubmitting || isLoading || user?.isAdminUser === 'false'}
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
    </>
  );
};
