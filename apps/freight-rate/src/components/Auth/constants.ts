import { phoneNumberValidation, VALIDATION_RULES } from '@/lib/validations';
import * as Yup from 'yup';

export enum CompanyType {
  COMPANY = 'company',
  INDIVIDUAL = 'individual',
}

const baseSchema = {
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
  companyName: Yup.string(),
  officeNumber: Yup.string(),
  phone: Yup.string()
    .required('Required')
    .test('phone', 'Please enter valid phone number', phoneNumberValidation),
  password: Yup.string()
    .min(
      8,
      `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
    )
    .matches(
      VALIDATION_RULES.passwordWithoutSpecialChar,
      `Password must be at least 8 characters including a lower-case letter, an upper-case letter, and a number`,
    )
    .required('Required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), undefined], 'Passwords must match')
    .required('Required'),
  agreements: Yup.boolean().isTrue('Required'),
  companyType: Yup.string().required('Select company type'),
};
const fullSchema = {
  ...baseSchema,
  companyName: Yup.string()
    .required('Required')
    .min(3, 'Company name must be no greater than 50 and at least 3 characters long')
    .max(50, 'Company name must be no greater than 50 and at least 3 characters long')
    .matches(VALIDATION_RULES.lang, 'Invalid character(s).'),
  officeNumber: Yup.string().test('phone', 'Please enter valid office number', (value) => {
    if (value === '+1') {
      return true;
    }
    return phoneNumberValidation(value);
  }),
};

export const baseSignUpSchemaObject = Yup.object(baseSchema);

export const fullSignUpSchemaObject = Yup.object(fullSchema);
