import { useLocalStorage } from '@/hooks/useLocalStorage';
import { authState } from '@/states/auth';
import { userState } from '@/states/user';
import { useRouter } from 'next/router';
import { useRecoilState, useSetRecoilState } from 'recoil';
import { mutate } from 'swr';

export const useSignOut = () => {
  const { removeItem } = useLocalStorage();
  const [innerUser, setUser] = useRecoilState(userState);
  const setExpired = useSetRecoilState(authState);
  const router = useRouter();
  const onSignOut = (event: any) => {
    event.preventDefault();
    logout();
  };
  const logout = () => {
    setExpired({ expiredAt: null });
    setUser({ user: null, isLoading: false });
    removeItem('id_token');
    removeItem('access_token');
    removeItem('refresh_token');
    mutate((key) => true, undefined, { revalidate: false });
    router.push('/login');
  };

  return { onSignOut };
};
