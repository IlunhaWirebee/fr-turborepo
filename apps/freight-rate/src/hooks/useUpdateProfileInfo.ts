import { ApiService } from '@/lib/services';
import { useSetRecoilState } from 'recoil';
import { alertState } from '@/states';
import { notificationOptions } from '@/constants/dashboard';
import { useAuth } from '@/auth';

interface ProfileInfoValues {
  email: string;
  firstName: string;
  lastName: string;
  notification: string[];
}

export const useUpdateProfileInfo = () => {
  const setAlertState = useSetRecoilState(alertState);
  const { refreshAccessToken } = useAuth();
  const generateNotificationObject = (selectedNotifications: string[]) => {
    let notificationObject = {};
    notificationOptions.forEach((option) => {
      notificationObject = {
        ...notificationObject,
        [option.value]: selectedNotifications.includes(option.value),
      };
    });

    return notificationObject;
  };
  const updateProfileInfo = async (values: ProfileInfoValues) => {
    const notificationArray = generateNotificationObject(values.notification);

    const body = {
      email: values.email,
      firstName: values.firstName,
      lastName: values.lastName,
      notifications: notificationArray,
    };
    try {
      const response = await ApiService.post('/api/v2/post/updateProfileInfo', body, {
        timeout: 60000,
      });
      if (!response?.success) {
        setAlertState({
          text: 'Server error. Please try again later.',
          show: true,
        });
        return;
      }

      setAlertState({
        text: 'Profile updated successfully',
        show: true,
      });
      refreshAccessToken();
      return response;
    } catch (e) {
      setAlertState({
        text: 'Server error. Please try again later.',
        show: true,
      });
      console.error(e);
    }
  };

  return { updateProfileInfo };
};
