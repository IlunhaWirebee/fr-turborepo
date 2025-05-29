import { useAuth } from '@/auth';
import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { LogOutIcon } from '@/components/Shared/Icons';
import { useWindowSize } from '@/hooks/useWindowEvents';
import { cn } from '@/lib/utils';
import { ArrowLeftCircle, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from '@/components/Shared/Tooltip';
import { adminPortalPages, shipmentPages, sidebarPages } from './Constants';
import { SidebarPages } from '@/@types/main';
import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';

export const Sidebar = ({ isAdminPortal }: { isAdminPortal?: boolean }) => {
  const router = useRouter();
  const { pathname } = router;
  const { windowSize } = useWindowSize();
  const [active, setActive] = useState(true);
  const { onSignOut } = useAuth();
  const { user } = useRecoilValue(userState);

  useEffect(() => {
    if (!windowSize || windowSize.innerWidth >= 1024) {
      return;
    }

    setActive(false);
  }, []);
  return (
    <div>
      <div className="lg:relative h-[98%] absolute left-1 z-20 top-0">
        <div className="sticky top-2 pb-2">
          <div
            className={cn(
              'duration-200 flex bg-white lg:bg-transparent flex-col gap-3 p-1.5 rounded-2xl border border-gray-200 lg:border-none lg:p-0',
              active ? 'w-[150px] ' : 'w-11',
              windowSize && windowSize?.innerWidth <= 1024 && active
                ? 'border lg:border-none bg-white '
                : 'h-11 lg:h-auto border-none bg-transparent',
            )}
          >
            {/* Desktop button */}
            <button
              onClick={() => setActive(!active)}
              className="hidden lg:flex w-11 h-11 p-2.5 bg-white rounded-[10px] shadow border border-gray-200 justify-center items-center hover:bg-gray-50 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4"
            >
              <ArrowLeftCircle
                className={cn('min-w-[24px] w-6 h-6 text-gray-700', !active && 'rotate-180')}
              />
            </button>
            {/* Mobile button*/}
            <button
              onClick={() => setActive(!active)}
              className="lg:hidden flex w-11 h-11 p-2.5 bg-white rounded-[10px] shadow border border-gray-200 justify-center items-center hover:bg-gray-50 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4"
            >
              <ArrowLeftCircle
                className={cn(
                  'min-w-[24px] w-6 h-6 text-gray-700 rotate-180',
                  active && windowSize && windowSize.innerWidth <= 1024 ? 'rotate-0' : 'rotate-180',
                )}
              />
            </button>

            <div className="flex flex-col gap-3 overflow-hidden relative">
              {!isAdminPortal && (
                <>
                  {' '}
                  <div className="flex flex-col gap-1">
                    {sidebarPages.map((page, index) => {
                      if (user?.isIndividualUser === 'true' && page.name === 'Company') {
                        return (
                          <SidebarItem
                            key={index}
                            page={{
                              ...page,
                              name: 'Account',
                            }}
                            pathname={pathname}
                            active={active}
                          />
                        );
                      }
                      return (
                        <SidebarItem key={index} page={page} pathname={pathname} active={active} />
                      );
                    })}
                  </div>
                  <HorizontalLine />
                  <div className="flex flex-col gap-1">
                    {shipmentPages.map((page, index) => {
                      return (
                        <SidebarItem key={index} page={page} pathname={pathname} active={active} />
                      );
                    })}
                  </div>
                </>
              )}
              {isAdminPortal && (
                <>
                  <div className="flex flex-col gap-1">
                    {adminPortalPages.map((page, index) => {
                      return (
                        <SidebarItem key={index} page={page} pathname={pathname} active={active} />
                      );
                    })}
                  </div>
                </>
              )}

              <HorizontalLine />
              {user?.isGodUser === 'true' && !isAdminPortal && (
                <div>
                  <SidebarItem
                    page={{
                      name: 'Admin portal',
                      route: '/admin-portal/all-shipments/?page=1&filterBy=all',
                      icon: LayoutDashboard,
                    }}
                    pathname={pathname}
                    active={active}
                  />
                </div>
              )}
              {user?.isGodUser === 'true' && isAdminPortal && (
                <div>
                  <SidebarItem
                    page={{
                      name: 'Customer portal',
                      route: '/dashboard/profile',
                      icon: LayoutDashboard,
                    }}
                    pathname={pathname}
                    active={active}
                  />
                </div>
              )}
              <SidebarItem
                page={{ name: 'Logout', route: '#', icon: LogOutIcon }}
                pathname={pathname}
                active={active}
                onClick={onSignOut}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SidebarItem = ({
  page,
  pathname,
  active,
  onClick,
}: {
  page: SidebarPages;
  pathname: string;
  active: boolean;
  onClick?: (e) => void;
}) => {
  const LinkIcon = page.icon;
  return (
    <>
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild className="cursor-pointer">
            <Link href={page.route} onClick={onClick}>
              <div
                className={`relative flex text-gray-500 items-center justify-start w-fit max-w-full px-3 py-2 h-9 rounded-[10px] text-sm font-semibold hover:bg-white hover:text-gray-700 focus:bg-white focus:ring-[#F2F4F7] focus:ring-4 overflow-hidden ${
                  pathname === page.route ? 'bg-white text-gray-700' : ''
                }`}
              >
                <LinkIcon
                  strokeWidth="2"
                  className={cn(
                    'w-5 h-5 min-w-[20px] absolute top-2 left-3 opacity-0',
                    !active && 'opacity-100',
                  )}
                />

                <div className={cn('flex', !active && 'opacity-0')}>
                  <span className="whitespace-pre">{page.name}</span>
                </div>
              </div>
            </Link>
          </TooltipTrigger>{' '}
          <TooltipContent
            side="right"
            className={cn('px-3 py-2 rounded-[10px]', active && 'hidden')}
          >
            <span className="whitespace-pre ">{page.name}</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </>
  );
};
