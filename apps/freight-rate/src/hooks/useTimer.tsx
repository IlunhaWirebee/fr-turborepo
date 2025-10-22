import { useEffect, useState } from 'react';

export const useTimer = ({
  delay = 60,
  onTimeout,
  reinit,
}: {
  delay: number;
  onTimeout?: () => void;
  reinit?: boolean;
}) => {
  const [time, setTime] = useState(delay);

  useEffect(() => {
    setTime(delay);
  }, [reinit]);

  useEffect(() => {
    if (time === 0) {
      onTimeout?.();
      return;
    }
    const timer = setTimeout(() => {
      setTime(time - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [time]);

  return time;
};
