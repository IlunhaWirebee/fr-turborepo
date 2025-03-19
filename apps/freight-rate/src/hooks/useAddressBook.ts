import { AddressBook } from '@/@types/TAI';
import { fetcher } from '@/lib/fetcher';
import { ApiService } from '@/lib/services';
import { alertState } from '@/states';
import { useEffect, useState } from 'react';
import { useSetRecoilState } from 'recoil';
import useSWR, { mutate, useSWRConfig } from 'swr';

export const useGetAddressBook = () => {
  const { data, error, isLoading } = useSWR<any>(`/api/v2/get/getAddressBook`, fetcher, {
    revalidateOnFocus: false,
  });

  return { isLoading, addressBookList: data?.addressBook, error };
};
export const useAddressBookSearch = ({ companyName }) => {
  const searchParams = new URLSearchParams();
  searchParams.append('companyName', companyName);
  const { data, error, isLoading } = useSWR<{ addressBookList: AddressBook[] }>(
    `/api/v2/get/getAddressBookSearch?${searchParams.toString()}`,
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  return { isLoading, addressBookList: data?.addressBookList, error };
};
export const useAddAddressBook = () => {
  const { cache } = useSWRConfig();
  const [isLoading, setIsLoading] = useState(false);
  const setAlertState = useSetRecoilState(alertState);
  const createAddressBook = async (
    values: AddressBook,
    setAddModalState: (value: boolean) => void,
  ) => {
    const creatingErrorMessage = 'Error while creating new address book item.';
    setIsLoading(true);
    try {
      const response = await ApiService.post('/api/v2/post/createAddressBook', values);

      if (!response?.success) {
        setAlertState({ show: true, text: creatingErrorMessage });
        setIsLoading(false);
      }

      setAlertState({ show: true, text: 'You successfully added address book item.' });
      setAddModalState(false);
      setIsLoading(false);

      cache.delete('/api/v2/get/getAddressBook');
      mutate('/api/v2/get/getAddressBook');
    } catch (error) {
      console.error('error', error);
      setIsLoading(false);
      setAlertState({ show: true, text: creatingErrorMessage });
    }
  };
  return { isLoading, createAddressBook };
};

export const useUpdateAddressBook = () => {
  const { cache } = useSWRConfig();

  const setAlertState = useSetRecoilState(alertState);

  const [isLoading, setIsLoading] = useState(false);

  const updateAddressBook = async (
    data: {
      email: string;
      firstName: string;
      lastName: string;
      role: string;
      auth0UserId: string;
      staffId: string;
    },
    setAddModalState: (value: boolean) => void,
  ) => {
    const updatingErrorMessage = 'Error while updating Address book item.';
    setIsLoading(true);
    try {
      const response = await ApiService.post(`/api/v2/post/updateAddressBook`, data);

      if (!response?.success) {
        setAlertState({ show: true, text: updatingErrorMessage });
        setIsLoading(false);
        return;
      }
      cache.delete('/api/v2/get/getAddressBook');
      mutate('/api/v2/get/getAddressBook');

      setIsLoading(false);
      setAddModalState(false);

      setAlertState({ show: true, text: 'Address Book item successfully updated.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: updatingErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, updateAddressBook };
};
export const useDeleteAddressBook = () => {
  const { cache } = useSWRConfig();

  const setAlertState = useSetRecoilState(alertState);

  const [isLoading, setIsLoading] = useState(false);

  const deleteAddressBook = async (body, setDeleteModalState: (value: boolean) => void) => {
    const deleteErrorMessage = 'Error while deleting address book item.';

    setIsLoading(true);

    try {
      const response = await ApiService.post(`/api/v2/post/deleteAddressBook`, body);

      if (!response?.success) {
        setAlertState({ show: true, text: deleteErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setDeleteModalState(false);

      cache.delete('/api/v2/get/getAddressBook');
      mutate('/api/v2/get/getAddressBook');

      setAlertState({ show: true, text: 'Address book item successfully deleted.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, deleteAddressBook };
};

export const useAddressBookAutofill = (selectedZipCode: string) => {
  const addressBookInitial = useGetAddressBook();
  const randomString = 'rutjfkde';
  const [autoComplete, setAutoComplete] = useState('');

  useEffect(() => {
    if (!addressBookInitial.isLoading && addressBookInitial?.addressBookList?.length) {
      const addressMatchZip = addressBookInitial.addressBookList.find(
        (item) => item.zipCode === selectedZipCode,
      );
      if (!addressMatchZip) {
        return;
      }
      setAutoComplete(randomString);
    }
  }, [addressBookInitial.isLoading]);
  return { autoComplete };
};
