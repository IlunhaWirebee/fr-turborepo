import { fetcher } from '@/lib/fetcher';
import { ApiService } from '@/lib/services';
import { alertState } from '@/states';
import { useState } from 'react';
import { useSetRecoilState } from 'recoil';
import useSWR, { mutate, useSWRConfig } from 'swr';

export const useGetUsersList = () => {
  const { data, error, isLoading } = useSWR<any>(`/api/v2/get/getUsers`, fetcher, {
    revalidateOnFocus: false,
  });
  const users = data?.users.toSorted(function (a, b) {
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });
  return { isLoading, usersList: users, error };
};

export const useUpdateUser = () => {
  const setAlertState = useSetRecoilState(alertState);
  const { cache } = useSWRConfig();
  const [isLoading, setIsLoading] = useState(false);

  const updateUser = async (user: {
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    auth0UserId: string;
    staffId: string;
  }) => {
    setIsLoading(true);
    try {
      const response = await ApiService.post(`/api/v2/post/updateUser`, user);

      if (!response?.success) {
        setAlertState({ show: true, text: 'Error while updating user.' });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);

      cache.delete('/api/v2/get/getUsers');
      mutate('/api/v2/get/getUsers');

      setAlertState({ show: true, text: 'User successfully updated.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: 'Error while updating user.' });
      setIsLoading(false);
    }
  };

  return { isLoading, updateUser };
};
export const useDeleteUser = () => {
  const setAlertState = useSetRecoilState(alertState);
  const { cache } = useSWRConfig();
  const [isLoading, setIsLoading] = useState(false);

  const deleteUser = async (user: {
    auth0UserId: string;
    staffId: string;
    firstName: string;
    lastName: string;
  }) => {
    const deleteErrorMessage = 'Error while deleting user.';

    setIsLoading(true);
    try {
      const response = await ApiService.post(`/api/v2/post/deleteUser`, user);

      if (!response?.success) {
        setAlertState({ show: true, text: deleteErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);

      cache.delete('/api/v2/get/getUsers');
      mutate('/api/v2/get/getUsers');

      setAlertState({ show: true, text: 'User successfully deleted.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, deleteUser };
};

export const useUpdateUserRole = () => {
  const setAlertState = useSetRecoilState(alertState);

  const { cache } = useSWRConfig();
  const [isUserRoleLoading, setIsLoading] = useState(false);
  const errorMessage = 'Error while updating user role.';
  const updateUserRole = async (isAdminUser: string, auth0UserId: string) => {
    setIsLoading(true);
    try {
      const response = await ApiService.post(`/api/v2/post/updateUserRole`, {
        isAdminUser: isAdminUser,
        auth0UserId: auth0UserId,
      });
      cache.delete('/api/v2/get/getUsers');
      mutate('/api/v2/get/getUsers');
      setIsLoading(false);
      setAlertState({ show: true, text: 'User role successfully updated.' });
      return;
    } catch (error) {
      setAlertState({ show: true, text: errorMessage });
      console.error('error', error);
      setIsLoading(false);
    }
  };

  return { isUserRoleLoading, updateUserRole };
};
