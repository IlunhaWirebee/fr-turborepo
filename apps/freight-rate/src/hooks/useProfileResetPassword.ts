import { ApiService } from '@/lib/services';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { alertState } from '@/states';
import { ResetPasswordBody } from '@/@types/dashboard';
import { userState } from '@/states/user';
import { AuthResponse } from '@/@types/main';
import { useAuth } from '@/auth';
import { serverErrorsConstants } from '@/constants/server';

export const useProfileResetPassword = () => {
  const setAlertState = useSetRecoilState(alertState);
  const { user } = useRecoilValue(userState);
  const { refreshAccessToken } = useAuth();

  const resetPassword = async (body: ResetPasswordBody): Promise<AuthResponse> => {
    try {
      if (!user) {
        setAlertState({
          text: 'User not found',
          show: true,
        });
        return {
          success: false,
          error: 'User not found',
          fieldName: 'email',
        };
      }

      const resetProfilePasswordResponse = await ApiService.post(
        '/api/v2/post/resetProfilePassword',
        body,
      );

      if (
        !resetProfilePasswordResponse?.success &&
        resetProfilePasswordResponse.errorCode == serverErrorsConstants.invalidGrant
      ) {
        return {
          success: false,
          error: 'Current password is incorrect',
          fieldName: 'currentPassword',
        };
      }
    } catch (e) {
      console.error(e);
      setAlertState({
        text: 'Server error. Please try again later.',
        show: true,
      });
      return { success: false };
    }
    refreshAccessToken();
    setAlertState({
      text: 'Password updated successfully',
      show: true,
    });
    return { success: true };
  };
  return { resetPassword };
};
