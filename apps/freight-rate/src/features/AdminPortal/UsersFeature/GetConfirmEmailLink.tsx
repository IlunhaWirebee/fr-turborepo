import { Button } from '@/components/Shared/Button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
import { ApiService } from '@/lib/services';
import { buildQueryParams } from '@/lib/utils';
import { Link2 } from 'lucide-react';
import { useCallback, useState } from 'react';

export const GetConfirmEmailLink = ({ user }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const handleClick = useCallback(async () => {
    try {
      setIsLoading(true);
      setCopied(false);
      const res = await ApiService.get(
        `/api/v2/admin/get/getUserConfirmEmailLink?${buildQueryParams({ email: user.email })}`,
      );

      if (res?.success) {
        navigator.clipboard.writeText(res.link);
        setCopied(true);
      }
    } catch (error) {
      console.error('Error fetching confirm email link:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            className="h-auto p-0.5 bg-transparent hover:bg-gray-100 active:bg-gray-200"
            variant="link"
            onClick={handleClick}
            disabled={isLoading}
          >
            <Link2 className="w-4 h-4 text-gray-600" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <span className="text-xs font-medium">
            {copied ? 'Copied!' : isLoading ? 'Loading...' : 'Copy confirm email link'}
          </span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
