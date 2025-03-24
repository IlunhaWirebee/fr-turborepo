import { useLoadScript } from '@react-google-maps/api';
import { useState } from 'react';

export const useLoadGoogleMapsScript = () => {
  const [libraries] = useState<any>(['places']);
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: libraries,
  });

  return { isLoaded };
};
