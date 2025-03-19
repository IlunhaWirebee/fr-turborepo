import { HeadingH2 } from '@/components/Typography/HeadingH2';

import { XCircle } from 'lucide-react';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Button } from '@/components/Shared/Button';

export const SignUpTokenUsed = () => {
  return (
    <div className="w-full flex items-center justify-center h-full text-center">
      <div className=" flex items-center justify-center flex-col gap-6 max-w-[500px]">
        <div className="w-16 h-16 flex items-center justify-center border rounded-full border-error-400">
          <XCircle className="w-8 h-8 text-error-400" />
        </div>
        <div className="flex justify-center items-center flex-col gap-4">
          <HeadingH2>Your email has already been successfully verified</HeadingH2>
          <Paragraph className="text-center">
            It seems You've tried to verify your email again. No worries, Your account is already
            confirmed in the Freight Rate system.
          </Paragraph>
        </div>
        <Button variant={'tertiary'} href={'/login'}>
          Login
        </Button>
      </div>
    </div>
  );
};
