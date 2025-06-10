import { fetcher } from '@/lib/fetcher';
import { User } from '@/server/db/schema';
import useSWR from 'swr';

export const useGetUserPaymentTerms = () => {
  const { isLoading, data } = useSWR<User>(`/api/v2/get/getUserPaymentTerms`, fetcher);
  return {
    isLoading,
    paymentTerms: data?.paymentTerms || '',
  };
};
