import * as Yup from 'yup';
import { VALIDATION_RULES, phoneNumberValidation } from '@/lib/validations';

export const thirdFormStepSchema = Yup.object().shape({
  timeFrom: Yup.date().required('Required'),
  timeTo: Yup.date().required('Required'),
  companyNameFrom: Yup.string()
    .required('Required')
    .matches(VALIDATION_RULES.lang, 'Invalid character(s).')
    .min(3, 'Location Name must be no greater than 50 and at least 3 characters long')
    .max(50, 'Location Name must be no greater than 50 and at least 3 characters long'),
  emailFrom: Yup.string()
    .email('Invalid email address')
    .required('Required')
    .matches(VALIDATION_RULES.email, 'Invalid email address'),
  firstNameFrom: Yup.string()
    .required('Required')
    .max(50, 'First name must be no greater than 50 and at least 1 character long')
    .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),
  lastNameFrom: Yup.string()
    .required('Required')
    .max(50, 'Last name must be no greater than 50 and at least 1 character long')
    .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),
  phoneFrom: Yup.string()
    .required('Required')
    .test('phone', 'Please enter valid phone number', phoneNumberValidation),
  address1From: Yup.string().required('Required'),
  cityFrom: Yup.string().required('Required'),
  stateFrom: Yup.string().required('Required'),
  zipCodeFrom: Yup.string().required('Required'),
  cityStateZipCodeFrom: Yup.string().required('Required'),
  companyNameTo: Yup.string()
    .required('Required')
    .matches(VALIDATION_RULES.lang, 'Invalid character(s).')
    .min(3, 'Location Name must be no greater than 50 and at least 3 characters long')
    .max(50, 'Location Name must be no greater than 50 and at least 3 characters long'),
  emailTo: Yup.string()
    .email('Invalid email address')
    .required('Required')
    .matches(VALIDATION_RULES.email, 'Invalid email address'),
  firstNameTo: Yup.string()
    .required('Required')
    .max(50, 'First name must be no greater than 50 and at least 1 character long')
    .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),
  lastNameTo: Yup.string()
    .required('Required')
    .max(50, 'Last name must be no greater than 50 and at least 1 character long')
    .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),
  phoneTo: Yup.string()
    .required('Required')
    .test('phone', 'Please enter valid phone number', phoneNumberValidation),
  address1To: Yup.string().required('Required'),
  cityTo: Yup.string().required('Required'),
  stateTo: Yup.string().required('Required'),
  zipCodeTo: Yup.string().required('Required'),
  cityStateZipCodeTo: Yup.string().required('Required'),
});
