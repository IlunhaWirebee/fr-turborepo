import { useRouter } from 'next/router';
import { ApiService } from '@/lib/services';
import { useEffect, useState } from 'react';

export const useConfirmResetPassword = () => {
  const router = useRouter();
  const [confirmStatus, setConfirmStatus] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  let { token, email } = router.query;
  const onPageLoad = async () => {
    const response = await ApiService.post(`/api/v2/post/confirmResetPassword`, { token });
    if (response?.success) {
      setConfirmStatus(true);
      return;
    }
    setError(true);
  };
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    if (!token) {
      router.push('/reset-password');
      return;
    }
    onPageLoad();
  }, [router.isReady]);

  return { confirmStatus, error, token, email };
};
