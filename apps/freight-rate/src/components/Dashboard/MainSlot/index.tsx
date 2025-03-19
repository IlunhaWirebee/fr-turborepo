import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { ReactNode, useState, useEffect, useRef } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { alertState } from '@/states';
import { generalConstants } from '@/constants/general';
import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';
import { cn } from '@/lib/utils';
import { XClose } from '@/components/Shared/Icons';

export const DashboardMainSlot = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      <PagesStructureSlot>{children}</PagesStructureSlot>
    </div>
  );
};

const PagesStructureSlot = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <div className="flex flex-col h-full flex-1 relative bg-gray-50">
        <Header whiteBg />
        <AlertLine />
        <div className="">{children}</div>
      </div>
      <Footer />
    </>
  );
};

export const DashboardMainSectionSlot = ({
  children,
  className,
  isAdminPortal,
}: {
  children: ReactNode;
  className?: string;
  isAdminPortal?: boolean;
}) => {
  return (
    <Section className={cn('sm:pt-16 pt-16 bg-gray-50 relative flex-1 h-full', className)}>
      <Container className={isAdminPortal ? 'max-w-[1700px]' : ''}>
        <div className="flex lg:gap-10">{children}</div>
      </Container>
    </Section>
  );
};

const AlertLine = () => {
  const alertStateValue = useRecoilValue(alertState);
  const setAlertState = useSetRecoilState(alertState);
  const [styles, setStyles] = useState({ height: 0, opacity: 0, visiblity: 'hidden' });
  const textNode: any = useRef(null);

  const showAlert = (height = 52) => {
    setStyles({ height: height, opacity: 1, visiblity: 'visible' });
  };
  const hideAlert = () => {
    setStyles({ height: 0, opacity: 0, visiblity: 'hidden' });
    setAlertState({ show: false, text: '' });
  };

  useEffect(() => {
    if (!alertStateValue.show) {
      return;
    }

    new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      }, 100);
    }).then(() => {
      const height = textNode.current?.scrollHeight + 28;
      showAlert(height);
    });
  }, [alertStateValue]);

  return (
    <div
      style={{ height: styles.height, opacity: styles.opacity }}
      className="w-full bg-black flex-col justify-center items-center inline-flex duration-300"
      id={generalConstants.dashboardSlotSectionId}
    >
      <div className="self-stretch px-1 py-3.5 justify-start items-center inline-flex">
        <div className="grow shrink basis-0 justify-start items-center gap-3 flex relative">
          <div className="grow shrink basis-0 justify-center items-center gap-1.5 flex px-7">
            <div
              className={cn(
                'text-white font-semibold leading-normal text-sm sm:text-base',
                alertStateValue?.textClassName,
              )}
              ref={textNode}
            >
              {alertStateValue.text}
            </div>
          </div>
          <div className="p-2.5 rounded-lg justify-center items-center flex absolute right-0 -top-2">
            <button className="outline-none bg-none appearance-none" onClick={hideAlert}>
              <XClose className="w-5 h-5 relative text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
