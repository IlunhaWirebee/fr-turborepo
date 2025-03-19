import axios from 'axios';
import { buildQueryParams } from './utils';
import { TaiLocationResponse } from '@/@types/TAI';

interface AddressForSmartyStreets {
  street: string;
  street2: string;
  city: string;
  state: string;
  zipcode: string | number;
}

export const getLocationHelpers = () => {
  const getGeocodingDataByLatLng = async (lat: number, lng: number, type = 'postal_code') => {
    const zipResponse = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat}%2C${lng}&result_type=${type}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`,
    );
    return { data: zipResponse.data };
  };
  const getDistanceMatrix = async (origins: string, destinations: string) => {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/distancematrix/json?${buildQueryParams({
        departure_time: 'now',
        destinations: destinations,
        origins: origins,
        units: 'imperial',
        key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
      })}`,
    );
    return { data: response.data };
  };

  const getZipCode = (data) => {
    // Check if the input data has "results" array and if it's not empty
    if (data.results && data.results.length > 0) {
      // Loop through the address components
      for (let component of data.results[0].address_components) {
        // Check if the component has a "types" array that includes "postal_code"
        if (component.types.includes('postal_code')) {
          // Return the postal code
          return component.short_name;
        }
      }
    }
  };

  const getLocationByZip = async (
    zipCode: string | number,
  ): Promise<{ data: TaiLocationResponse }> => {
    const locationResponse = await axios.get(
      `${process.env.NEXT_AUTH_TAI_API_URL}/api/location/zipCodes?zipCode=${zipCode}`,
    );
    return { data: locationResponse.data };
  };

  const validateStreetAddressType = async (address: AddressForSmartyStreets): Promise<any[]> => {
    const { data } = await axios.post(
      `https://us-street.api.smarty.com/street-address?${buildQueryParams({
        'auth-id': process.env.NEXT_PRIVATE_SMARTY_STREETS_AUTH_ID,
        'auth-token': process.env.NEXT_PRIVATE_SMARTY_STREETS_AUTH_TOKEN,
      })}`,
      [{ ...address, candidates: 10 }],
    );

    return data;
  };
  return {
    getGeocodingDataByLatLng,
    getZipCode,
    getLocationByZip,
    getDistanceMatrix,
    validateStreetAddressType,
  };
};
