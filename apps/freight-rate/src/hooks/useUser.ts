import { fetcher } from '@/lib/fetcher';
import { User } from '@/server/db/schema';
import { userState } from '@/states/user';
import { useRecoilState } from 'recoil';
import useSWR from 'swr';

export const useGetUserPaymentTerms = () => {
  const [userData] = useRecoilState(userState);
  const { isLoading, data } = useSWR<User>(
    userData?.user?.customerId ? `/api/v2/get/getUserPaymentTerms` : null,
    fetcher,
  );
  return {
    isLoading,
    paymentTerms: data?.paymentTerms || '',
  };
};
