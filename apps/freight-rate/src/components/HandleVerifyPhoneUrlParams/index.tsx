import { getCookie, setCookie } from '@/lib/helpers';
import { verifyPhoneState } from '@/states';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useSetRecoilState } from 'recoil';

const HandleVerifyPhoneUrlParams = () => {
  const router = useRouter();
  const setVerifyPhone = useSetRecoilState(verifyPhoneState);
  useEffect(() => {
    const verifyPhone: string = router.query.verify_phone as string;

    if (verifyPhone) {
      const week = 7 * 24 * 60 * 60 * 1000;
      setCookie('verify_phone', verifyPhone, week);
      setVerifyPhone(verifyPhone);
      return;
    }
    const verify_phone = getCookie('verify_phone');

    if (verify_phone) {
      setVerifyPhone(verify_phone);
    }
  }, [router.isReady]);
  return null;
};

export default HandleVerifyPhoneUrlParams;
