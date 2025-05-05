import { useAuth } from '@/auth/useAuth';
import { ApiService } from '@/lib/services';
import { useGetPaginationPagesCount } from '@/hooks/usePaginationPagesCount';
import { userState } from '@/states/user';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';

const publicPages = [
  '/login',
  '/sign-up',
  '/reset-password',
  '/reset-password-confirm',
  '/get-a-quote',
  '/blog',
  '/blog/[slug]',
  '/features',
  '/ltl-freight',
  '/truckload-ftl',
  '/about-us',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/cookies',
  '/faq',
  '/case-studies',
  '/confirm-email',
  '/email-confirmed',
  '/staff/email-confirmed',
  '/start-quote',
  '/get-quotes',
  '/company-exists',
  '/carriers',
  '/carriers/[slug]',
];
const skipRedirectPages = [
  '/get-a-quote',
  '/blog',
  '/blog/[slug]',
  '/features',
  '/ltl-freight',
  '/truckload-ftl',
  '/about-us',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/cookies',
  '/faq',
  '/case-studies',
  '/start-quote',
  '/get-quotes',
  '/company-exists',
  '/carriers',
  '/carriers/[slug]',
];

const privateRoutes = ['/dashboard', '/admin-portal'];

const adminPortalUrl = '/admin-portal';

const isPublicPage = (pathname: string) => publicPages.includes(pathname);
const isAdminPortalPage = (pathname: string) => pathname.includes(adminPortalUrl);
const isPrivatePage = (pathname: string) => privateRoutes.some((item) => pathname.includes(item));

const skipRedirectFrom = (pathname: string) => skipRedirectPages.includes(pathname);

const getQuoteStatus = (pickUpDate: string) => {
  const today = new Date();
  const pickUpDateObj = new Date(pickUpDate);
  if (pickUpDateObj.toDateString() === today.toDateString()) {
    return 'book';
  }
  return pickUpDateObj.getTime() > today.getTime() ? 'book' : 'expired';
};

export const AuthWrapper = ({ children }) => {
  const [isSSR, setSSR] = useState(true);
  const router = useRouter();
  const { user, isLoading } = useRecoilValue(userState);
  const setUserState = useSetRecoilState(userState);
  const { init } = useAuth();
  useGetPaginationPagesCount();

  useEffect(() => {
    setSSR(false);
    init();
  }, []);

  if (isSSR) {
    return children;
  }
  if (isLoading) {
    return null;
  }

  if (!user && isPrivatePage(router.pathname) && router.pathname !== '/') {
    router.push('/login');
    return null;
  }
  if (
    user &&
    user.isGodUser === 'true' &&
    router.pathname !== '/' &&
    isPublicPage(router.pathname) &&
    !skipRedirectFrom(router.pathname)
  ) {
    router.push('/admin-portal/all-shipments/?page=1&filterBy=all');
    return null;
  }
  if (
    user &&
    user.isGodUser !== 'true' &&
    isAdminPortalPage(router.pathname) &&
    !skipRedirectFrom(router.pathname)
  ) {
    router.push('/login');
    return null;
  }

  if (
    user &&
    user.redirectAfterFirstLoginUrl &&
    router.pathname !== '/' &&
    isPublicPage(router.pathname) &&
    !skipRedirectFrom(router.pathname)
  ) {
    const getAQuoteUrl = new URL(user.redirectAfterFirstLoginUrl);
    const pickUpDate = getAQuoteUrl.searchParams.get('pickUpDate') || '';
    const quoteAction = getQuoteStatus(pickUpDate);
    getAQuoteUrl.searchParams.set('quoteAction', quoteAction);
    router.push(getAQuoteUrl.href).then(async () => {
      await ApiService.post('/api/v2/post/updateRedirectAfterFirstLoginUrl', {});
      await new Promise((resolve) => setTimeout(resolve, 3000));
      setUserState({ user: { ...user, redirectAfterFirstLoginUrl: '' }, isLoading: false });
    });
    return null;
  }
  if (
    user &&
    router.pathname !== '/' &&
    isPublicPage(router.pathname) &&
    !skipRedirectFrom(router.pathname)
  ) {
    router.push('/dashboard/profile');
    return null;
  }

  return children;
};
