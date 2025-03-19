import { QuotesResponse } from '@/@types/Quotes';
import { fetcher } from '@/lib/fetcher';
import { ApiService } from '@/lib/services';
import { alertState } from '@/states';
import { useState } from 'react';
import { useSetRecoilState } from 'recoil';
import useSWR, { mutate, useSWRConfig } from 'swr';

export const useGetQuotes = () => {
  const { data, error, isLoading } = useSWR<{ quotesList: QuotesResponse[] }>(
    `/api/v2/get/getQuotes`,
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  return { isLoading, quotesList: data?.quotesList || [], error };
};

export const useDeleteQuote = () => {
  const { cache } = useSWRConfig();

  const setAlertState = useSetRecoilState(alertState);

  const [isLoading, setIsLoading] = useState(false);

  const deleteQuote = async (
    body: { id: number },
    setDeleteModalState: (value: boolean) => void,
  ) => {
    const deleteErrorMessage = 'Error while deleting quote.';

    setIsLoading(true);

    try {
      const response = await ApiService.post(`/api/v2/post/deleteQuote`, body);

      if (!response?.success) {
        setAlertState({ show: true, text: deleteErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setDeleteModalState(false);

      cache.delete('/api/v2/get/getQuotes');
      mutate('/api/v2/get/getQuotes');

      setAlertState({ show: true, text: 'Quote successfully deleted.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, deleteQuote };
};
