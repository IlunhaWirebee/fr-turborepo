import { ItemCatalogForm } from '@/@types/TAI';
import { fetcher } from '@/lib/fetcher';
import { ApiService } from '@/lib/services';
import { alertState } from '@/states';
import { unitsState } from '@/states/company';
import { userState } from '@/states/user';
import { useEffect, useState } from 'react';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';
import useSWR, { mutate, useSWRConfig } from 'swr';

export const useGetItemCatalog = () => {
  const { data, error, isLoading } = useSWR<{ itemCatalog: ItemCatalogForm[] }>(
    `/api/v2/get/getItemCatalog`,
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  return { isLoading, itemCatalogList: data?.itemCatalog, error };
};
export const useItemCatalogSearch = ({ description }) => {
  const searchParams = new URLSearchParams();
  searchParams.append('description', description);
  const { data, error, isLoading } = useSWR<{ itemCatalog: ItemCatalogForm[] }>(
    `/api/v2/get/getItemCatalogSearch?${searchParams.toString()}`,
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  return { isLoading, itemCatalogList: data?.itemCatalog, error };
};
export const useGetDefaultUnit = () => {
  const setUnitsState = useSetRecoilState(unitsState);
  const { data, error, isLoading } = useSWR<{ defaultUnits: string }>(
    `/api/v2/get/getDefaultUnits`,
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );
  if (!data?.defaultUnits) {
    return { isLoading, defaultUnits: data?.defaultUnits, error };
  }

  setUnitsState({ defaultUnits: data.defaultUnits, isLoading: isLoading });

  return { isLoading, defaultUnits: data.defaultUnits, error };
};
export const useGetDefaultUnitsForQuoteForm = () => {
  const [unitsRecoilState, setUnitsState] = useRecoilState(unitsState);
  const { user } = useRecoilValue(userState);
  useEffect(() => {
    if (!user) {
      return;
    }
    setUnitsState({ defaultUnits: unitsRecoilState.defaultUnits, isLoading: true });

    ApiService.get('/api/v2/get/getDefaultUnits').then((response) => {
      if (!response?.defaultUnits) {
        setUnitsState({ defaultUnits: unitsRecoilState.defaultUnits, isLoading: false });
        return;
      }
      setUnitsState({ defaultUnits: response?.defaultUnits, isLoading: false });
    });
  }, []);
};
export const useUpdateDefaultUnits = () => {
  const { cache } = useSWRConfig();
  const [isLoading, setIsLoading] = useState(false);
  const setAlertState = useSetRecoilState(alertState);

  const updateDefaultUnits = async (defaultUnits: string) => {
    const updatingErrorMessage = 'Error while updating units.';
    setIsLoading(true);
    try {
      const response = await ApiService.post(`/api/v2/post/updateDefaultUnits`, {
        defaultUnits,
      });

      if (!response?.success) {
        setAlertState({ show: true, text: updatingErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      cache.delete('/api/v2/get/getDefaultUnits');
      mutate('/api/v2/get/getDefaultUnits');

      setAlertState({
        show: true,
        text: 'Units Updated! All items in your catalog have been successfully updated with the new units. Please review to ensure accuracy.',
      });
    } catch (error) {
      console.error('error', error);
      setIsLoading(false);
      setAlertState({ show: true, text: updatingErrorMessage });
    }
  };

  return { isUpdateActionLoading: isLoading, updateDefaultUnits };
};

export const useAddItemCatalog = () => {
  const { cache } = useSWRConfig();
  const [isLoading, setIsLoading] = useState(false);
  const setAlertState = useSetRecoilState(alertState);
  const createItemCatalog = async (
    values: ItemCatalogForm,
    setAddModalState: (value: boolean) => void,
  ) => {
    const creatingErrorMessage = 'Error while creating new item.';
    setIsLoading(true);
    try {
      const response = await ApiService.post('/api/v2/post/createItemCatalog', values);

      if (!response?.success) {
        setAlertState({ show: true, text: creatingErrorMessage });
        setIsLoading(false);
      }

      setAlertState({ show: true, text: 'You successfully added item.' });
      setAddModalState(false);
      setIsLoading(false);

      cache.delete('/api/v2/get/getItemCatalog');
      mutate('/api/v2/get/getItemCatalog');
    } catch (error) {
      console.error('error', error);
      setIsLoading(false);
      setAlertState({ show: true, text: creatingErrorMessage });
    }
  };
  return { isLoading, createItemCatalog };
};

export const useUpdateItemCatalog = () => {
  const { cache } = useSWRConfig();

  const setAlertState = useSetRecoilState(alertState);

  const [isLoading, setIsLoading] = useState(false);

  const updateItemCatalog = async (
    data: ItemCatalogForm,
    setAddModalState: (value: boolean) => void,
  ) => {
    const updatingErrorMessage = 'Error while updating catalog item.';
    setIsLoading(true);
    try {
      const response = await ApiService.post(`/api/v2/post/updateItemCatalog`, data);

      if (!response?.success) {
        setAlertState({ show: true, text: updatingErrorMessage });
        setIsLoading(false);
        return;
      }
      cache.delete('/api/v2/get/getItemCatalog');
      mutate('/api/v2/get/getItemCatalog');

      setIsLoading(false);
      setAddModalState(false);

      setAlertState({ show: true, text: 'Item successfully updated.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: updatingErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, updateItemCatalog };
};
export const useDeleteItemCatalog = () => {
  const { cache } = useSWRConfig();

  const setAlertState = useSetRecoilState(alertState);

  const [isLoading, setIsLoading] = useState(false);

  const deleteItemCatalog = async (
    body: { id: number },
    setDeleteModalState: (value: boolean) => void,
  ) => {
    const deleteErrorMessage = 'Error while deleting item catalog item.';

    setIsLoading(true);

    try {
      const response = await ApiService.post(`/api/v2/post/deleteItemCatalog`, body);

      if (!response?.success) {
        setAlertState({ show: true, text: deleteErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setDeleteModalState(false);

      cache.delete('/api/v2/get/getItemCatalog');
      mutate('/api/v2/get/getItemCatalog');

      setAlertState({ show: true, text: 'Item catalog successfully deleted.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, deleteItemCatalog };
};
