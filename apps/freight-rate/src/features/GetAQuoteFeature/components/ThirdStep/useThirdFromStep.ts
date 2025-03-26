import { PreparedShiplifyLocationResponse } from '@/@types/shiplify';
import {
  destinationAccessorialsTypes,
  originAccessorialsTypes,
} from '@/components/Accessorials/Constants';
import { accessorialsList } from '@/constants/Accessorials';
import { getAccessorialCode, getCarriersItems } from '@/hooks/useGetAQuoteFeature';
import { ApiService } from '@/lib/services';
import { useRouter } from 'next/router';
import { useCallback, useState } from 'react';

export interface LocationModalState {
  state: boolean;
  data: {
    pickUp: string;
    dropOff: string;
  } | null;
}

export const useThirdFromStep = ({
  setQuotes,
  setQuotesLoading,
  parentFormikValues,
  setParentFormikValue,
  setCurrentTabStep,
}) => {
  const router = useRouter();
  const [locationValidationModalState, setLocationValidationModalState] =
    useState<LocationModalState>({
      state: false,
      data: null,
    });

  const reRunQuoteRates = useCallback(async () => {
    setCurrentTabStep(2);
    scrollTo(0, 0);
    setQuotesLoading(true);
    getCarriersItems(
      parentFormikValues,
      parentFormikValues['originCountry'],
      parentFormikValues['destinationCountry'],
      setParentFormikValue,
      router,
    )
      .then((res) => {
        setQuotes(res?.quotes);
        setQuotesLoading(false);
        setLocationValidationModalState({ state: false, data: null });
      })
      .catch((err) => {
        console.error(err);
        setQuotesLoading(false);
      });
  }, [
    locationValidationModalState,
    setQuotes,
    setQuotesLoading,
    router,
    setLocationValidationModalState,
    parentFormikValues,
    setParentFormikValue,
    setCurrentTabStep,
  ]);

  const getInitialValues = ({ parentFormikValues, pickupDate }): Record<string, any> => {
    const defaultDateTimeFrom = new Date(pickupDate);
    defaultDateTimeFrom.setHours(10);
    defaultDateTimeFrom.setMinutes(0);
    defaultDateTimeFrom.setSeconds(0);
    const defaultDateTimeTo = new Date(pickupDate);
    defaultDateTimeTo.setHours(17);
    defaultDateTimeTo.setMinutes(0);
    defaultDateTimeTo.setSeconds(0);

    const cityStateZipCodeTo = `${parentFormikValues.shipmentDetails['cityTo']}, ${parentFormikValues.shipmentDetails['stateTo']}, ${parentFormikValues.shipmentDetails['zipCodeTo']}`;
    const cityStateZipCodeFrom = `${parentFormikValues.shipmentDetails['cityFrom']}, ${parentFormikValues.shipmentDetails['stateFrom']}, ${parentFormikValues.shipmentDetails['zipCodeFrom']}`;

    return {
      timeFrom: parentFormikValues.shipmentDetails['timeFrom'] || defaultDateTimeFrom,
      timeTo: parentFormikValues.shipmentDetails['timeTo'] || defaultDateTimeTo,
      saveShippingFromAddress:
        'saveShippingFromAddress' in parentFormikValues.shipmentDetails
          ? parentFormikValues.shipmentDetails['saveShippingFromAddress']
          : true,
      saveShippingToAddress:
        'saveShippingToAddress' in parentFormikValues.shipmentDetails
          ? parentFormikValues.shipmentDetails['saveShippingToAddress']
          : true,
      addressToSavedToBook: parentFormikValues.shipmentDetails['addressToSavedToBook'] || false,
      addressFromSavedToBook: parentFormikValues.shipmentDetails['addressFromSavedToBook'] || false,
      address1From: parentFormikValues.shipmentDetails['address1From'] || '',
      address2From: parentFormikValues.shipmentDetails['address2From'] || '',
      cityFrom: parentFormikValues.shipmentDetails['cityFrom'] || '',
      companyNameFrom: parentFormikValues.shipmentDetails['companyNameFrom'] || '',
      emailFrom: parentFormikValues.shipmentDetails['emailFrom'] || '',
      firstNameFrom: parentFormikValues.shipmentDetails['firstNameFrom'] || '',
      lastNameFrom: parentFormikValues.shipmentDetails['lastNameFrom'] || '',
      phoneFrom: parentFormikValues.shipmentDetails['phoneFrom'] || '',
      address1To: parentFormikValues.shipmentDetails['address1To'] || '',
      address2To: parentFormikValues.shipmentDetails['address2To'] || '',
      cityTo: parentFormikValues.shipmentDetails['cityTo'] || '',
      companyNameTo: parentFormikValues.shipmentDetails['companyNameTo'] || '',
      emailTo: parentFormikValues.shipmentDetails['emailTo'] || '',
      firstNameTo: parentFormikValues.shipmentDetails['firstNameTo'] || '',
      lastNameTo: parentFormikValues.shipmentDetails['lastNameTo'] || '',
      phoneTo: parentFormikValues.shipmentDetails['phoneTo'] || '',
      cityStateZipCodeTo,
      cityStateZipCodeFrom,
      stateFrom: parentFormikValues.shipmentDetails['stateFrom'] || '',
      stateTo: parentFormikValues.shipmentDetails['stateTo'] || '',
      zipCodeFrom: parentFormikValues.shipmentDetails['zipCodeFrom'] || '',
      zipCodeTo: parentFormikValues.shipmentDetails['zipCodeTo'] || '',
      latFrom: parentFormikValues.shipmentDetails['latFrom'] || '',
      lngFrom: parentFormikValues.shipmentDetails['lngFrom'] || '',
      latTo: parentFormikValues.shipmentDetails['latTo'] || '',
      lngTo: parentFormikValues.shipmentDetails['lngTo'] || '',
      countryFrom: parentFormikValues.shipmentDetails['countryFrom'] || '',
      countryTo: parentFormikValues.shipmentDetails['countryTo'] || '',
    };
  };
  const onFormSubmit = useCallback(
    async ({ values, setFieldValue }) => {
      const formBody = { ...values };
      if (values.saveShippingFromAddress && !values.addressFromSavedToBook) {
        const body = {
          companyName: values.companyNameFrom,
          firstName: values.firstNameFrom,
          lastName: values.lastNameFrom,
          email: values.emailFrom,
          phone: values.phoneFrom,
          address1: values.address1From,
          address2: values.address2From,
          city: values.cityFrom,
          state: values.stateFrom,
          zipCode: values.zipCodeFrom,
          country: values.countryFrom,
          lat: values.latFrom,
          lng: values.lngFrom,
        };
        ApiService.post('/api/v2/post/createAddressBook', body).catch((err) => {
          console.error(err);
        });
        setFieldValue('addressFromSavedToBook', true);
        formBody['addressFromSavedToBook'] = true;
      }
      if (values.saveShippingToAddress && !values.addressToSavedToBook) {
        const body = {
          companyName: values.companyNameTo,
          firstName: values.firstNameTo,
          lastName: values.lastNameTo,
          email: values.emailTo,
          phone: values.phoneTo,
          address1: values.address1To,
          address2: values.address2To,
          city: values.cityTo,
          state: values.stateTo,
          zipCode: values.zipCodeTo,
          country: values.countryTo,
          lat: values.latTo,
          lng: values.lngTo,
        };
        ApiService.post('/api/v2/post/createAddressBook', body).catch((err) => {
          console.error(err);
        });
        setFieldValue('addressToSavedToBook', true);
        formBody['addressToSavedToBook'] = true;
      }

      setParentFormikValue('shipmentDetails', formBody);

      const pickUpAddress = {
        name: values.companyNameFrom,
        streetAddress: values.address1From,
        city: values.cityFrom,
        state: values.stateFrom,
        zip: values.zipCodeFrom,
      };
      const dropOffAddress = {
        name: values.companyNameTo,
        streetAddress: values.address1To,
        city: values.cityTo,
        state: values.stateTo,
        zip: values.zipCodeTo,
      };

      const originMainAccessorial = getAccessorialCode(parentFormikValues.originAccessorialsType);
      const originAccessorials = [...parentFormikValues.originAccessorials];
      if (originMainAccessorial) {
        originAccessorials.push(originMainAccessorial);
      }

      const originTypeName = originAccessorialsTypes.find(
        (item) => item.value === parentFormikValues.originAccessorialsType,
      )?.label;
      const destinationMainAccessorial = getAccessorialCode(
        parentFormikValues.destinationAccessorialsType,
      );
      const destinationAccessorials = [...parentFormikValues.destinationAccessorials];
      if (destinationMainAccessorial) {
        destinationAccessorials.push(destinationMainAccessorial);
      }
      const destinationTypeName = destinationAccessorialsTypes.find(
        (item) => item.value === parentFormikValues.destinationAccessorialsType,
      )?.label;

      try {
        const result: {
          success: boolean;
          pickUp: PreparedShiplifyLocationResponse;
          dropOff: PreparedShiplifyLocationResponse;
        } = await ApiService.post('/api/v2/post/validateStreetAddressTypes', {
          pickUpAddress,
          dropOffAddress,
        });

        if (!result.success) {
          setCurrentTabStep(4);
          scrollTo(0, 0);
          return;
        }

        // check if pickUp location is correct
        const isResidentialPickUp = result.pickUp.residential;
        const isLimitedAccessPickUp = result.pickUp.limitedAccessPickUp;
        const isDockAccessPickUp = result.pickUp.dockAccess;
        const isCommercialPickUp = result.pickUp.commercial;
        const isForkliftPickUp = result.pickUp.forklift;

        const isResidentialDelivery = result.dropOff.residential;
        const isLimitedAccessDelivery = result.dropOff.limitedAccessDelivery;
        const isDockAccessDelivery = result.dropOff.dockAccess;
        const isCommercialDelivery = result.dropOff.commercial;
        const isForkliftDelivery = result.dropOff.forklift;

        let pickUpLocationTypeName = originTypeName;
        let pickUpLocationNewAccessorials: any = [];

        let dropOffLocationTypeName = destinationTypeName;
        let dropOffLocationNewAccessorials: any = [];

        // origin
        if (isResidentialPickUp && !originAccessorials.includes('REP')) {
          if (originAccessorials.includes('LFTP')) {
            setParentFormikValue('originAccessorials', ['REP']);
          } else {
            setParentFormikValue('originAccessorials', [...originAccessorials, 'REP', 'LFTP']);
            pickUpLocationNewAccessorials.push('LFTP');
          }
          setParentFormikValue('originAccessorialsType', '55');
          setParentFormikValue('originAccessorialBusinesDockAndForkliftSelected', false);
          pickUpLocationTypeName = 'Residential';
        }

        if (isLimitedAccessPickUp && !originAccessorials.includes('ACHP')) {
          setParentFormikValue('originAccessorials', [...originAccessorials, 'ACHP']);
          pickUpLocationNewAccessorials.push('ACHP');
        }

        if (
          isCommercialPickUp &&
          originMainAccessorial == 'REP' &&
          ((isDockAccessPickUp !== 'empty' && isDockAccessPickUp) ||
            (isForkliftPickUp !== 'empty' && isForkliftPickUp))
        ) {
          setParentFormikValue('originAccessorialsType', '0');
          setParentFormikValue('originAccessorialBusinesDockAndForkliftSelected', true);
          pickUpLocationTypeName = 'Business with Dock or Forklift';

          //remove residential and liftgate accessorials
          setParentFormikValue(
            'originAccessorials',
            originAccessorials.filter((item) => item !== 'REP' && item !== 'LFTP'),
          );
        }

        if (
          isCommercialPickUp &&
          originMainAccessorial == 'REP' &&
          isDockAccessPickUp !== 'empty' &&
          !isDockAccessPickUp &&
          isForkliftPickUp !== 'empty' &&
          !isForkliftPickUp
        ) {
          setParentFormikValue('originAccessorialsType', '1');
          setParentFormikValue('originAccessorials', [
            ...originAccessorials.filter((item) => item !== 'REP' && item !== 'LFTP'),
            'LFTP',
          ]);
          setParentFormikValue('originAccessorialBusinesDockAndForkliftSelected', true);
          pickUpLocationTypeName = 'Business without Dock and Forklift';
          pickUpLocationNewAccessorials.push('LFTP');
        }

        if (
          isCommercialPickUp &&
          originMainAccessorial == 'REP' &&
          isDockAccessPickUp === 'empty' &&
          isForkliftPickUp === 'empty'
        ) {
          setParentFormikValue('originAccessorialsType', '1');
          setParentFormikValue('originAccessorials', [
            ...originAccessorials.filter((item) => item !== 'REP' && item !== 'LFTP'),
            'LFTP',
          ]);
          setParentFormikValue('originAccessorialBusinesDockAndForkliftSelected', true);
          pickUpLocationTypeName = 'Business without Dock and Forklift';
          pickUpLocationNewAccessorials.push('LFTP');
        }

        // destination
        if (isResidentialDelivery && !destinationAccessorials.includes('RESD')) {
          if (destinationAccessorials.includes('LFTD')) {
            setParentFormikValue('destinationAccessorials', ['RESD']);
          } else {
            setParentFormikValue('destinationAccessorials', [
              ...destinationAccessorials,
              'RESD',
              'LFTD',
            ]);
            dropOffLocationNewAccessorials.push('LFTD');
          }
          setParentFormikValue('destinationAccessorialsType', '31');
          setParentFormikValue('destinationAccessorialBusinesDockAndForkliftSelected', false);
          dropOffLocationTypeName = 'Residential';
          dropOffLocationNewAccessorials.push('RESD');
        }

        if (isLimitedAccessDelivery && !destinationAccessorials.includes('ACHD')) {
          setParentFormikValue('destinationAccessorials', [...destinationAccessorials, 'ACHD']);
          dropOffLocationNewAccessorials.push('ACHD');
        }

        if (
          isCommercialDelivery &&
          destinationMainAccessorial === 'RESD' &&
          ((isDockAccessDelivery !== 'empty' && isDockAccessDelivery) ||
            (isForkliftDelivery !== 'empty' && isForkliftDelivery))
        ) {
          setParentFormikValue('destinationAccessorialsType', '0');
          setParentFormikValue('destinationAccessorialBusinesDockAndForkliftSelected', true);
          dropOffLocationTypeName = 'Business with Dock or Forklift';

          //remove residential and liftgate accessorials
          setParentFormikValue(
            'destinationAccessorials',
            destinationAccessorials.filter((item) => item !== 'RESD' && item !== 'LFTD'),
          );
        }
        if (
          isCommercialDelivery &&
          destinationMainAccessorial == 'RESD' &&
          isDockAccessDelivery === 'empty' &&
          isForkliftDelivery === 'empty'
        ) {
          setParentFormikValue('destinationAccessorialsType', '1');
          setParentFormikValue('destinationAccessorials', [
            ...destinationAccessorials.filter((item) => item !== 'RESD' && item !== 'LFTD'),
            'LFTD',
          ]);
          setParentFormikValue('destinationAccessorialBusinesDockAndForkliftSelected', true);
          dropOffLocationTypeName = 'Business without Dock and Forklift';
          dropOffLocationNewAccessorials.push('LFTD');
        }

        if (
          isCommercialDelivery &&
          destinationMainAccessorial == 'REPD' &&
          ((isDockAccessDelivery !== 'empty' && !isDockAccessDelivery) ||
            (isForkliftDelivery !== 'empty' && !isForkliftDelivery))
        ) {
          setParentFormikValue('destinationAccessorialsType', '1');
          setParentFormikValue('destinationAccessorials', [
            ...destinationAccessorials.filter((item) => item !== 'RESD' && item !== 'LFTD'),
            'LFTD',
          ]);
          setParentFormikValue('destinationAccessorialBusinesDockAndForkliftSelected', true);
          dropOffLocationTypeName = 'Business without Dock and Forklift';
          dropOffLocationNewAccessorials.push('LFTD');
        }

        if (
          pickUpLocationTypeName !== originTypeName ||
          pickUpLocationNewAccessorials.length ||
          dropOffLocationTypeName !== destinationTypeName ||
          dropOffLocationNewAccessorials.length
        ) {
          const pickUpLocationNewAccessorialsString = pickUpLocationNewAccessorials.reduce(
            (acc, item) => {
              const name = accessorialsList.find((accessorial) => accessorial.code === item)?.name;
              if (!name || name === pickUpLocationTypeName) {
                return acc;
              }

              if (!acc) {
                return `${name}`;
              }
              return `${acc} and ${name} `;
            },
            '',
          );
          const dropOffLocationNewAccessorialsString = dropOffLocationNewAccessorials.reduce(
            (acc, item) => {
              const name = accessorialsList.find((accessorial) => accessorial.code === item)?.name;
              if (!name || name === dropOffLocationTypeName) {
                return acc;
              }
              if (!acc) {
                return `${name}`;
              }
              return `${acc} and ${name} `;
            },
            '',
          );

          const newPickUpLocationTypeName =
            pickUpLocationTypeName === originTypeName ? '' : pickUpLocationTypeName;
          const pickUpString = newPickUpLocationTypeName
            ? `${newPickUpLocationTypeName}${
                pickUpLocationNewAccessorialsString
                  ? ', ' + pickUpLocationNewAccessorialsString
                  : ''
              }`
            : pickUpLocationNewAccessorialsString;
          const newDropOffLocationTypeName =
            dropOffLocationTypeName === destinationTypeName ? '' : dropOffLocationTypeName;
          const dropOffString = newDropOffLocationTypeName
            ? `${newDropOffLocationTypeName}${
                dropOffLocationNewAccessorialsString
                  ? ', ' + dropOffLocationNewAccessorialsString
                  : ''
              }`
            : dropOffLocationNewAccessorialsString;
          setLocationValidationModalState({
            state: true,
            data: {
              pickUp: pickUpString,
              dropOff: dropOffString,
            },
          });
          setParentFormikValue('isShipmentLocationsValidated', true);
          return;
        }

        setCurrentTabStep(4);
        scrollTo(0, 0);
      } catch (error) {
        console.error(error);
        setCurrentTabStep(4);
        scrollTo(0, 0);
      }
    },
    [parentFormikValues, setParentFormikValue, setCurrentTabStep],
  );
  return { getInitialValues, onFormSubmit, locationValidationModalState, reRunQuoteRates };
};
