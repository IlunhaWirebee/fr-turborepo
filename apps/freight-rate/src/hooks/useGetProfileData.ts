import { ApiService } from '@/lib/services';
import { useEffect, useState } from 'react';

export const useGetProfileData = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [initialValues, setInitialValues] = useState({
    email: '',
    firstName: '',
    lastName: '',
    notification: [''],
  });

  useEffect(() => {
    ApiService.get('/api/v2/get/getProfileInfo').then((data) => {
      if (!data?.userData) {
        return;
      }

      const filteredNotifications = data.userData.notifications
        .filter((item) => Object.values(item)[0] === true)
        .map((obj) => Object.entries(obj)[0][0]);

      setInitialValues({
        email: data.userData.email,
        firstName: data.userData.firstName,
        lastName: data.userData.lastName,
        notification: filteredNotifications,
      });

      setIsLoading(false);
    });
  }, []);

  return { isLoading, initialValues };
};
