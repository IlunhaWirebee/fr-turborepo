import { Button } from '../Button';
import { useAuth } from '@/auth';
import { useEffect } from 'react';
import { AuthService } from '@/lib/services';
import { EmailVerificationVerified } from '@/components/Shared/Icons/EmailVerificationVerified';
export const EmailConfirmed = ({ refresh_token }: { refresh_token?: string }) => {
  const { getUserFromToken, authorizeUser } = useAuth();
  const loginUser = async () => {
    if (!refresh_token) {
      return;
    }

    const res = await AuthService.refreshAccessToken(refresh_token);

    const user = getUserFromToken({
      access_token: res.access_token,
      id_token: res.id_token,
      refresh_token,
    });
    authorizeUser(user);
  };

  useEffect(() => {
    setTimeout(loginUser, 2500);
  }, []);

  return (
    <div className="mx-auto flex flex-col items-center gap-8 justify-center">
      <EmailVerificationVerified />
      <h1 className="text-center max-w-4xl sm:text-3xl text-xl font-semibold">
        Your email has been successfully verified
      </h1>
      <Button
        variant={'tertiary'}
        size={'md'}
        onClick={loginUser}
        className="lg:text-white text-gray-900 text-base font-semibold px-[18px] leading-normal bg-yellow-400 rounded-lg shadow border border-yellow-400"
      >
        Login
      </Button>
    </div>
  );
};
