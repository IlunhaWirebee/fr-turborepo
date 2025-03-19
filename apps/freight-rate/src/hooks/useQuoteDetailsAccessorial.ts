import { accessorialsList } from '@/constants/Accessorials';
import { useGetAQuoteFeature } from './useGetAQuoteFeature';

export const useQuoteDetailsAccessorial = (values: any) => {
  const { getAccessorialCode } = useGetAQuoteFeature();

  function getAccessorialNamesArray(
    accessorialsCodes: string[],
    locationTypeAccessorialId: string,
  ): string[] {
    const locationTypeAccessorialCode = getAccessorialCode(locationTypeAccessorialId);

    const locationTypeAccessorialName = accessorialsList.find(
      (accessorial) => accessorial.code === locationTypeAccessorialCode,
    )?.name;
    const accessorials = accessorialsList
      .filter((accessorial) => accessorialsCodes.includes(accessorial.code))
      .map((accessorial) => accessorial.name);

    if (locationTypeAccessorialId === '386') {
      return [...accessorials, 'Church Pickup'];
    }

    return [...accessorials, ...(locationTypeAccessorialName ? [locationTypeAccessorialName] : [])];
  }

  const originAccessorials: string[] = getAccessorialNamesArray(
    values['originAccessorials'],
    values.originAccessorialsType,
  );

  const destinationAccessorials: string[] = getAccessorialNamesArray(
    values['destinationAccessorials'],
    values.destinationAccessorialsType,
  );

  return { originAccessorials, destinationAccessorials };
};
