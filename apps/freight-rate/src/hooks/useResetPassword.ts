import { ApiService } from '@/lib/services';

export const useResetPassword = () => {
  const sendResetPasswordEmail = async (email: string) => {
    try {
      return await ApiService.post('/api/v2/post/sendResetPasswordEmail', { email });
    } catch (error) {
      console.error('error', error);
      return error;
    }
  };
  return { sendResetPasswordEmail };
};
