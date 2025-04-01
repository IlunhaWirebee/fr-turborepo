import { useEffect, useRef } from 'react';

export const useHandleClickOutside = ({ setOpen }: { setOpen: (value: boolean) => void }) => {
  const node = useRef<HTMLDivElement>(null);

  const handleClick = (e: any) => {
    if (!node.current) {
      return;
    }
    if (node.current?.contains(e.target)) {
      // inside click
      return;
    }
    // outside click
    setOpen(false);
  };

  useEffect(() => {
    const controller = new AbortController();
    document.addEventListener('mousedown', handleClick, {
      signal: controller.signal,
    });

    return () => {
      controller.abort();
    };
  }, []);
  return node;
};
