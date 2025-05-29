import { cn } from '@/lib/utils';
import { useRouter } from 'next/router';
import { Button } from '@/components/Shared/Button';
import Link from 'next/link';
import { Avatar } from '../../Dashboard/Avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../Shared/Tooltip';
import { shipmentPages, sidebarPages } from '../../Dashboard/Sidebar/Constants';
import { HorizontalLine } from '../../Shared/HorizontalLine';
import { User } from '@/@types/main';
import { useSignOut } from '@/auth/useLogout';

export const ButtonsForLoggedUser = ({
  hideLinks,
  user,
  onGetAQuoteClick,
}: {
  hideLinks?: boolean;
  user: User;
  onGetAQuoteClick: () => void;
}) => {
  const { onSignOut } = useSignOut();
  const router = useRouter();
  const { pathname } = router;
  const isAdminPortal = pathname.includes('admin-portal');
  return (
    <>
      <div
        className={cn(
          'lg:justify-start justify-center items-center gap-6 flex mt-6 lg:mt-0',
          hideLinks && 'mt-24',
        )}
      >
        <div>
          {onGetAQuoteClick ? (
            <Button
              variant={'tertiary'}
              onClick={onGetAQuoteClick}
              className="text-base font-semibold px-[18px] leading-normal rounded-lg "
            >
              Get a quote
            </Button>
          ) : (
            <Button
              variant={'tertiary'}
              href="/get-a-quote"
              className="text-base font-semibold px-[18px] leading-normal rounded-lg "
            >
              Get a quote
            </Button>
          )}
        </div>
        <div>
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={'/dashboard/profile'}>
                  <Avatar className="w-11 h-11 text-base" />
                </Link>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                align="end"
                className=" bg-white text-gray-700 p-4 max-w-[400px] lg:block hidden"
              >
                <div className="flex flex-col gap-1.5 overflow-hidden relative">
                  <div className="flex flex-col gap-1.5">
                    {sidebarPages.map((page, index) => {
                      return (
                        <Link href={page.route} key={page.route}>
                          <div
                            className={`relative flex  text-gray-500 items-center justify-start w-fit max-w-full px-2 py-0.5 rounded-[10px] text-sm font-semibold hover:bg-gray-100 hover:text-gray-800 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4 overflow-hidden ${
                              pathname === page.route ? 'bg-white text-gray-700' : ''
                            }`}
                          >
                            {page.name}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <HorizontalLine />
                  <div className="flex flex-col gap-1.5">
                    {shipmentPages.map((page, index) => {
                      return (
                        <Link href={page.route} key={page.route}>
                          {' '}
                          <div
                            className={`relative flex  text-gray-500 items-center justify-start w-fit max-w-full px-2 py-0.5 rounded-[10px] text-sm font-semibold hover:bg-gray-100 hover:text-gray-800 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4 overflow-hidden  ${
                              pathname === page.route ? 'bg-white text-gray-700' : ''
                            }`}
                          >
                            {page.name}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <HorizontalLine />
                  {user?.isGodUser === 'true' && !isAdminPortal && (
                    <div>
                      <Link href="/admin-portal/all-shipments/?page=1&filterBy=all">
                        <div
                          className={`relative flex  text-gray-500 items-center justify-start w-fit max-w-full px-2 py-0.5 rounded-[10px] text-sm font-semibold hover:bg-gray-100 hover:text-gray-800 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4 overflow-hidden `}
                        >
                          Admin portal
                        </div>
                      </Link>
                    </div>
                  )}
                  {user?.isGodUser === 'true' && isAdminPortal && (
                    <div>
                      <Link href="/dashboard/profile">
                        <div
                          className={`relative flex  text-gray-500 items-center justify-start w-fit max-w-full px-2 py-0.5 rounded-[10px] text-sm font-semibold hover:bg-gray-100 hover:text-gray-800 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4 overflow-hidden `}
                        >
                          Customer portal
                        </div>
                      </Link>
                    </div>
                  )}
                  <Link href="#" onClick={onSignOut}>
                    <div
                      className={`relative flex  text-gray-500 items-center justify-start w-fit max-w-full px-2 py-0.5 rounded-[10px] text-sm font-semibold hover:bg-gray-100 hover:text-gray-800 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4 overflow-hidden `}
                    >
                      Logout
                    </div>
                  </Link>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </>
  );
};
