import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { ApiService } from '@/lib/services';
import Image from 'next/image';
import { useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import ContactFormImage from '../../../../public/assets/images/contact-page/contact_form_banner.webp';
import { Form, Formik } from 'formik';
import { InputLarge } from '@/components/Shared/InputLarge';
import * as Yup from 'yup';
import { VALIDATION_RULES, phoneNumberValidation } from '@/lib/validations';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Textarea } from '@/components/Shared/Textarea';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { Button } from '@/components/Shared/Button';
import { InputPhone } from '@/components/Shared/InputPhone';

export const ContactFormSection = () => {
  const [agreementsValue, setAgreementsValue] = useState<boolean>(false);
  const [agreementsTouched, setAgreementsTouched] = useState<boolean>(false);
  const [successMessageVisibility, setSuccessMessageVisibility] = useState<boolean>(false);
  const contactSectionRef = useRef<any>(null);

  function checkAgreementValue() {
    if (!agreementsValue) {
      setAgreementsTouched(true);
    }
  }
  function onChange(value, setFieldValue) {
    setFieldValue('recaptcha', value);
  }
  async function onFormSubmit(values) {
    try {
      const response = await ApiService.post(`/api/sendContactForm`, values);
      if (!response.success) {
        return;
      }

      setSuccessMessageVisibility(true);
      contactSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    } catch (e) {
      console.error(e);
    }
  }
  return (
    <Section id="contact-form" ref={contactSectionRef}>
      <Container>
        <div className="grid lg:grid-cols-2 gap-16">
          <Image
            placeholder="blur"
            src={ContactFormImage}
            alt="contact form"
            className="lg:max-w-[576px] lg:h-[796px] w-full h-full  rounded-3xl object-cover"
          />
          <Formik
            initialValues={{
              firstName: '',
              lastName: '',
              email: '',
              phone: '',
              message: '',
              agreements: false,
              recaptcha: '',
            }}
            onSubmit={onFormSubmit}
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
              phone: Yup.string()
                .required('Required')
                .test('phone', 'Please enter valid phone number', phoneNumberValidation),
              agreements: Yup.boolean().isTrue('Required'),
              recaptcha: Yup.string().required('Required'),
            })}
          >
            {({ isSubmitting, setFieldValue, values }) => {
              return (
                <>
                  {successMessageVisibility ? (
                    <div className="flex items-center justify-center">
                      <HeadingH2 className="-tracking-[0.72px] text-center">
                        Thank you for contacting us. <br />
                        We will get back to you shortly.
                      </HeadingH2>
                    </div>
                  ) : (
                    <Form className="lg:px-12 flex flex-col justify-between gap-12">
                      <div className="flex flex-col gap-5">
                        <HeadingH2 className="-tracking-[0.72px] text-left">
                          Online Inquiry Form
                        </HeadingH2>
                        <Paragraph>
                          Fill out our online form for a prompt and detailed reply to your freight
                          quote or service queries.
                          <br />
                          <br />
                          Provide us with details about your logistics requirements, and we'll
                          tailor our response to suit your specific needs.
                        </Paragraph>
                      </div>
                      <div className="flex gap-8 flex-col">
                        <div>
                          <div className="grid sm:grid-cols-2 sm:gap-8">
                            <InputLarge
                              name="firstName"
                              placeholder="First Name"
                              label="First Name"
                              className="mb-6"
                              inputClassName="pr-8"
                              data-1p-ignore
                            ></InputLarge>
                            <InputLarge
                              name="lastName"
                              placeholder="Last Name"
                              label="Last Name"
                              className="mb-6"
                              inputClassName="pr-8"
                              data-1p-ignore
                            ></InputLarge>
                          </div>
                          <InputLarge
                            name="email"
                            placeholder="you@company.com"
                            label="Email"
                            className="mb-6"
                            data-1p-ignore
                          ></InputLarge>

                          <InputPhone
                            name="phone"
                            label="Phone"
                            placeholder="Enter your number"
                            isLargeInput={true}
                            data-1p-ignore
                            className={'mb-6'}
                          ></InputPhone>
                          <Textarea
                            label="Message"
                            placeholder="Leave us a message..."
                            name="message"
                            data-1p-ignore
                            className="min-h-[90px] text-base placeholder:text-base mb-6"
                          ></Textarea>
                          <FormCheckbox
                            onChange={(event) => {
                              setAgreementsValue(event);
                              setFieldValue('agreements', event);
                            }}
                            error={agreementsTouched && !agreementsValue ? 'Required' : undefined}
                            name="agreements"
                            id="agreements"
                            variant={'secondary'}
                            label={
                              <div className="text-base text-gray-600 font-normal">
                                You agree to our friendly{' '}
                                <a
                                  href="/privacy-policy"
                                  className="underline underline-offset-4 hover:opacity-70 active:opacity-100"
                                  target="_blank"
                                >
                                  privacy policy
                                </a>
                                .
                              </div>
                            }
                            checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                          />

                          <ReCAPTCHA
                            sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                            className="mt-6"
                            onChange={(value) => onChange(value, setFieldValue)}
                          />
                        </div>
                        <Button
                          variant={'tertiary'}
                          size={'md'}
                          disabled={isSubmitting}
                          type="submit"
                          onClick={() => checkAgreementValue()}
                        >
                          Send
                        </Button>
                      </div>
                    </Form>
                  )}
                </>
              );
            }}
          </Formik>
        </div>
      </Container>
    </Section>
  );
};
