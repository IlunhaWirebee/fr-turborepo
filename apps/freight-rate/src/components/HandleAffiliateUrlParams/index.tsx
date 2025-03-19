import { getCookie, setCookie } from '@/lib/helpers';
import { affiliateIdState } from '@/states';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useSetRecoilState } from 'recoil';

const HandleAffiliateUrlParams = () => {
  const router = useRouter();
  const setAffiliateId = useSetRecoilState(affiliateIdState);
  useEffect(() => {
    const affiliateId: string = router.query.affiliate_id as string;

    if (affiliateId) {
      const week = 7 * 24 * 60 * 60 * 1000;
      setCookie('affiliate_id', affiliateId, week);
      setAffiliateId(affiliateId);
      return;
    }
    const affiliate_id = getCookie('affiliate_id');

    if (affiliate_id) {
      setAffiliateId(affiliate_id);
    }
  }, [router.isReady]);
  return null;
};

export default HandleAffiliateUrlParams;
