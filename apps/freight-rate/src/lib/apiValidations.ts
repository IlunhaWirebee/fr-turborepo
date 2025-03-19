import axios from 'axios';

export const apiValidations = () => {
  const validatePhone = async (phone: string): Promise<boolean> => {
    const authResponse = await axios.get(
      `https://phonevalidation.abstractapi.com/v1/?api_key=${process.env.NEXT_PRIVATE_PHONE_VALIDATION_API_KEY}&phone=${phone}`,
    );
    return authResponse.data.valid;
  };
  const validateEmail = async (email: string): Promise<'UNDELIVERABLE' | 'DELIVERABLE'> => {
    const authResponse = await axios.get(
      `https://emailvalidation.abstractapi.com/v1/?api_key=${process.env.NEXT_PRIVATE_EMAIL_VALIDATION_API_KEY}&email=${email}`,
    );
    return authResponse.data.deliverability;
  };
  return { validatePhone, validateEmail };
};
