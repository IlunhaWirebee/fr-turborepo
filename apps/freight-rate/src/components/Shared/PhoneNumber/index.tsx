import { usePhoneNumber } from '@/hooks/usePhoneNumber';
import { memo } from 'react';

const PhoneNumber = memo(
  ({ phoneNumber, extension }: { phoneNumber?: string | null; extension?: string | null }) => {
    if (!phoneNumber) {
      return null;
    }

    const phone = usePhoneNumber(phoneNumber);
    return (
      <span>
        {phone}
        {extension && <span style={{ marginLeft: '1em' }}>x{extension}</span>}
      </span>
    );
  },
);

PhoneNumber.displayName = 'PhoneNumber';

export { PhoneNumber };
