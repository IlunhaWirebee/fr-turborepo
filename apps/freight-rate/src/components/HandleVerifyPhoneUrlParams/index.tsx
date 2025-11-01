import { COOKIE_VERIFY_PHONE_NAME } from '@/components/HandleVerifyPhoneUrlParams/constants';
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
      setCookie(COOKIE_VERIFY_PHONE_NAME, verifyPhone, week);
      setVerifyPhone({ value: verifyPhone, isLoaded: true });
      return;
    }
    const verifyPhoneCookieValue = getCookie(COOKIE_VERIFY_PHONE_NAME);

    if (verifyPhoneCookieValue) {
      setVerifyPhone({ value: verifyPhoneCookieValue, isLoaded: true });
      return;
    }
    setVerifyPhone({ value: null, isLoaded: true });
  }, [router.isReady]);
  return null;
};

export default HandleVerifyPhoneUrlParams;
