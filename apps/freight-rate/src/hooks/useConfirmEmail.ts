import { useRouter } from 'next/router';
import { ApiService } from '@/lib/services';
import { getCookie, removeQueryParameters, setCookie } from '@/lib/helpers';
import { useEffect, useState } from 'react';

export const useConfirmEmail = () => {
  const router = useRouter();
  const [emailConfirmStatus, setEmailConfirmStatus] = useState<boolean>(false);
  const [serverError, setServerError] = useState<{ status: boolean; errorCode: string }>({
    status: false,
    errorCode: '',
  });
  let { token, refresh_token } = router.query;

  const onPageLoad = async () => {
    const quoteItem = localStorage.getItem('quoteItem');
    const savedQuoteItem = quoteItem ? JSON.parse(quoteItem) : null;
    const isLoadingFromPreviousLink = getCookie('confirmEmailAndCreateTaiCustomerToken');

    if (isLoadingFromPreviousLink) {
      // if user accidentally click by confirm link more that 2 times in a second
      // then we will wait for 10 seconds to get the correct response from the server
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
    setCookie('confirmEmailAndCreateTaiCustomerToken', token as string, 10_000);

    const response = await ApiService.post(
      `/api/confirmEmailAndCreateTaiCustomer`,
      { token, savedQuoteItem },
      { timeout: 65000 },
    );
    if (response?.success) {
      setEmailConfirmStatus(true);
      removeQueryParameters(router, ['token']);
      quoteItem && localStorage.removeItem('quoteItem');
    }
    if (!response?.success && response?.errorCode) {
      setServerError({ status: true, errorCode: response?.errorCode });
    }
  };
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    if (!token) {
      router.push('/login');
      return;
    }
    onPageLoad();
  }, [router.isReady]);

  return { serverError, emailConfirmStatus, refresh_token };
};
export const useConfirmStaffEmail = () => {
  const router = useRouter();
  const [emailConfirmStatus, setEmailConfirmStatus] = useState<boolean>(false);
  const [serverError, setServerError] = useState<{ status: boolean; errorCode: string }>({
    status: false,
    errorCode: '',
  });
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  let { token } = router.query;
  const onPageLoad = async () => {
    const isLoadingFromPreviousLink = getCookie('confirmEmailAndCreateTaiStuffToken');

    if (isLoadingFromPreviousLink) {
      // if user accidentally click by confirm link more that 2 times in a second
      // then we will wait for 10 seconds to get the correct response from the server
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
    setCookie('confirmEmailAndCreateTaiStuffToken', token as string, 10_000);

    const response = await ApiService.post(`/api/v2/post/confirmEmailAndCreateTaiStaff`, { token });
    if (response?.success) {
      setEmailConfirmStatus(true);
      removeQueryParameters(router, ['token']);
      setCredentials({ email: response?.email, password: response?.password });
    }
    if (!response?.success && response?.errorCode) {
      setServerError({ status: true, errorCode: response?.errorCode });
    }
  };
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    if (!token) {
      router.push('/login');
      return;
    }
    onPageLoad();
  }, [router.isReady]);

  return { serverError, emailConfirmStatus, credentials };
};
export const useConfirmSoteriaUserEmail = () => {
  const router = useRouter();
  const [emailConfirmStatus, setEmailConfirmStatus] = useState<boolean>(false);
  const [serverError, setServerError] = useState<{ status: boolean; errorCode: string }>({
    status: false,
    errorCode: '',
  });
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  let { token } = router.query;
  const onPageLoad = async () => {
    const isLoadingFromPreviousLink = getCookie('confirmEmailAndCreateTaiStuffToken');

    if (isLoadingFromPreviousLink) {
      // if user accidentally click by confirm link more that 2 times in a second
      // then we will wait for 10 seconds to get the correct response from the server
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
    setCookie('confirmEmailAndCreateTaiStuffToken', token as string, 10_000);

    const response = await ApiService.post(`/api/v2/post/confirmEmailForSoteriaUser`, { token });
    if (response?.success) {
      setEmailConfirmStatus(true);
      removeQueryParameters(router, ['token']);
      setCredentials({ email: response?.email, password: response?.password });
    }
    if (!response?.success && response?.errorCode) {
      setServerError({ status: true, errorCode: response?.errorCode });
    }
  };
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    if (!token) {
      router.push('/login');
      return;
    }
    onPageLoad();
  }, [router.isReady]);

  return { serverError, emailConfirmStatus, credentials };
};
