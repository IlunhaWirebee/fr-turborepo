import { fetcher } from '@/lib/fetcher';
import { ApiService } from '@/lib/services';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import useSWR from 'swr';

type TaiLocationResponse = {
  city: string;
  state: string;
  zip: string;
  county: string;
  country: number;
  latitude: number;
  longitude: number;
  daylightSaving: boolean;
};

type LocationInitialValues = {
  lat: number;
  lng: number;
  inputValue?: string | undefined;
} | null;

type GetLocationFromUrlParams = {
  name: string;
  onChange: (name: string, value: string) => void;
};
type GetLocationFromUrlResponse = {
  initialValues: LocationInitialValues;
  hookIsLoaded: boolean;
};
export const useGetLocationData = () => {
  const getZipCode = async (lat: number, lng: number): Promise<string> => {
    const { status, zipCode } = await ApiService.post('/api/getZipCodeByLatLng', { lat, lng });
    return status ? zipCode : null;
  };
  const getTaiLocation = async (zip: string): Promise<TaiLocationResponse> => {
    const { status, locationResponse } = await ApiService.post('/api/getTaiLocationByZip', { zip });
    return status ? locationResponse : null;
  };
  const getDistanceMatrixFromGoogle = async (origin: string, destination: string): Promise<any> => {
    const { status, locationResponse } = await ApiService.post('/api/getDistanceMatrix', {
      origin,
      destination,
    });
    return status ? locationResponse : null;
  };
  const getLocationFromUrl = ({
    name,
    onChange,
  }: GetLocationFromUrlParams): GetLocationFromUrlResponse => {
    const [initialValues, setInitialValues] = useState<LocationInitialValues>(null);
    const [loaded, setLoaded] = useState(false);

    const { isReady, query } = useRouter();
    const zip = query[`${name}Zip`];
    const inputValue = query[name];
    const city = query[`${name}City`];
    const state = query[`${name}State`];

    const setLocations = useCallback(
      async (zipValue: string, inputValue: string) => {
        if (!zipValue) {
          setLoaded(true);
          return;
        }
        const { latitude, longitude } = await getTaiLocation(zipValue);
        setInitialValues({ lat: latitude, lng: longitude, inputValue: inputValue });
        onChange(name, inputValue);
        onChange(`${name}Zip`, zipValue);

        if (!city || !state) {
          setLoaded(true);
          return;
        }

        onChange(`${name}City`, city as string);
        onChange(`${name}State`, state as string);
        setLoaded(true);
      },
      [name, onChange, city, state],
    );

    useEffect(() => {
      if (!isReady) {
        return;
      }

      if (!zip) {
        setLoaded(true);
        return;
      }

      setLocations(zip as string, inputValue as string);
    }, [isReady, setLocations]);
    return { initialValues, hookIsLoaded: loaded };
  };

  return { getZipCode, getTaiLocation, getLocationFromUrl, getDistanceMatrixFromGoogle };
};
interface LastHistoryLocationData {
  latitude: number;
  longitude: number;
  lastLocationUpdate: string;
  address: string;
}
export const useGetLastHistoryLocation = (shipmentId) => {
  const { data, error, isLoading } = useSWR<{
    locationData: LastHistoryLocationData | null;
    locationHistory: any[];
  }>(`/api/v2/get/getLastShipmentLocation/${shipmentId}`, fetcher, {
    revalidateOnFocus: false,
  });

  return {
    isLastLocationLoading: isLoading,
    locationData: data?.locationData,
    locationHistory: data?.locationHistory,
    error,
  };
};
