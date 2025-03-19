import { useAuth } from '@/auth';
import { userState } from '@/states/user';
import { useEffect, useRef } from 'react';
import { useRecoilValue } from 'recoil';

const TokenRefresher = () => {
  const interval = useRef<NodeJS.Timeout | undefined>();
  const { refreshAccessToken } = useAuth();
  const userObj = useRecoilValue(userState);

  const REFRESH_INTERVAL = 60_000;

  useEffect(() => {
    if (interval.current) {
      clearInterval(interval.current);
    }
    if (!userObj.user) {
      clearInterval(interval.current);
      return;
    }
    interval.current = setInterval(async () => {
      await refreshAccessToken();
    }, REFRESH_INTERVAL);

    return () => {
      if (interval.current) {
        clearInterval(interval.current);
      }
    };
  }, [refreshAccessToken]);

  return null;
};

export default TokenRefresher;
