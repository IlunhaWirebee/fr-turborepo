import { cn } from '@/lib/utils';
import { useEffect, useRef } from 'react';

const Tabs = ({ children, currentTabStep }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const scrollToActiveItem = (ref: HTMLDivElement) => {
    const activeItemIndex = currentTabStep - 1;
    const activeItem = ref.children[0].children[activeItemIndex] as HTMLElement;

    if (activeItem) {
      const containerWidth = ref.offsetWidth;
      const onePercentOfContainerWidth = containerWidth / 100;

      const activeItemWidth = activeItem.offsetWidth;
      const scrollPosition = activeItem.offsetLeft;
      const leftPadding = 16 - onePercentOfContainerWidth;

      if (currentTabStep !== 4) {
        ref.scrollLeft = scrollPosition - leftPadding - onePercentOfContainerWidth * currentTabStep;
      } else if (currentTabStep === 4) {
        ref.scrollLeft = scrollPosition - containerWidth + activeItemWidth;
      }
    }
  };

  useEffect(() => {
    if (!(window && window?.innerWidth < 768)) {
      return;
    }
    if (containerRef.current) {
      scrollToActiveItem(containerRef.current);
    }
  }, [currentTabStep]);

  return (
    <div className="w-full relative">
      <div
        className="overflow-auto w-[102%] md:w-auto no-scrollbar md:pl-0 pl-4"
        ref={containerRef}
      >
        <div className="flex border-[#F2F4F7] md:gap-4 gap-[1%] py-8 w-[200%] md:w-auto">
          {children.map((child, index) => (
            <button
              disabled={child.props.isDisable}
              key={child.props.label}
              className={cn(
                'md:flex-1 text-gray-700 md:w-auto w-[22%] text-sm text-left font-semibold border-t-[4px] border-gray-200 pt-2 disabled:border-gray-200',
                children[currentTabStep - 1].props.label === child.props.label
                  ? 'border-freight-rate-primary-600'
                  : '',
                currentTabStep > index + 1 ? 'border-freight-rate-primary-200' : '',
              )}
            >
              {child.props.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 md:px-0">
        {children.map((child) => {
          if (child.props.label === children[currentTabStep - 1].props.label) {
            return <div key={child.props.label}>{child.props.children}</div>;
          }
          return null;
        })}
      </div>
    </div>
  );
};

const Tab = ({ label, children, isDisable, tabNumber }) => {
  return (
    //@ts-ignore
    <div label={label} className="hidden">
      {children}
    </div>
  );
};
export { Tabs, Tab };
