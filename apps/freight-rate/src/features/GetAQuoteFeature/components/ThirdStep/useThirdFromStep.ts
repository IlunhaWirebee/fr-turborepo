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

const RESIDENTIAL = 'Residential';
const COMMERCIAL = 'Commercial';
const BUSINESS_WITH_DOCK_OR_FORKLIFT = 'Business with Dock or Forklift';
const BUSINESS_WITHOUT_DOCK_AND_FORKLIFT = 'Business without Dock and Forklift';
const TRADE_SHOW = 'Trade Show';

export interface LocationModalState {
  state: boolean;
  data: {
    pickUp: {
      accessorialsType: string;
      accessorialBusinesDockAndForkliftSelected: boolean;
      liftgateManuallyDisabled: boolean;
      newAccessorials: string[];
      mismatchingText: string;
    };
    pickUpItems: string[];
    dropOff: {
      accessorialsType: string;
      accessorialBusinesDockAndForkliftSelected: boolean;
      liftgateManuallyDisabled: boolean;
      newAccessorials: string[];
      mismatchingText: string;
    };
    dropOffItems: string[];
  } | null;
}

export const useThirdFromStep = ({
  setQuotes,
  setQuotesLoading,
  parentFormikValues,
  setParentFormikValue,
  setCurrentTabStep,
  setQuotesResponseError,
}) => {
  const router = useRouter();
  const [locationValidationModalState, setLocationValidationModalState] =
    useState<LocationModalState>({
      state: false,
      data: null,
    });

  const reRunQuoteRates = useCallback(async () => {
    const newPickUpLocationAccessorials = locationValidationModalState.data.pickUp.newAccessorials;
    const newDropOffLocationAccessorials =
      locationValidationModalState.data.dropOff.newAccessorials;
    const newPickUpLocationAccessorialsType =
      locationValidationModalState.data.pickUp.accessorialsType;
    const newPickUpLocationAccessorialBusinesDockAndForkliftSelected =
      locationValidationModalState.data.pickUp.accessorialBusinesDockAndForkliftSelected;
    const newPickUpLiftgateManuallyDisabled =
      locationValidationModalState.data.pickUp.liftgateManuallyDisabled;
    const newDropOffLocationAccessorialsType =
      locationValidationModalState.data.dropOff.accessorialsType;
    const newDropOffLocationAccessorialBusinesDockAndForkliftSelected =
      locationValidationModalState.data.dropOff.accessorialBusinesDockAndForkliftSelected;
    const newDropOffLiftgateManuallyDisabled =
      locationValidationModalState.data.dropOff.liftgateManuallyDisabled;

    setParentFormikValue('originAccessorialsType', newPickUpLocationAccessorialsType);
    setParentFormikValue('originAccessorials', newPickUpLocationAccessorials);
    setParentFormikValue(
      'originAccessorialBusinesDockAndForkliftSelected',
      newPickUpLocationAccessorialBusinesDockAndForkliftSelected,
    );
    setParentFormikValue('originLiftgateManuallyDisabled', newPickUpLiftgateManuallyDisabled);
    setParentFormikValue('destinationAccessorialsType', newDropOffLocationAccessorialsType);
    setParentFormikValue('destinationAccessorials', newDropOffLocationAccessorials);
    setParentFormikValue(
      'destinationAccessorialBusinesDockAndForkliftSelected',
      newDropOffLocationAccessorialBusinesDockAndForkliftSelected,
    );
    setParentFormikValue('destinationLiftgateManuallyDisabled', newDropOffLiftgateManuallyDisabled);
    setParentFormikValue(
      'originLocationMismatchingText',
      locationValidationModalState.data.pickUp.mismatchingText,
    );
    setParentFormikValue(
      'destinationLocationMismatchingText',
      locationValidationModalState.data.dropOff.mismatchingText,
    );
    setCurrentTabStep(2);
    scrollTo(0, 0);
    setQuotesLoading(true);

    const newValues = {
      originAccessorialsType: newPickUpLocationAccessorialsType,
      originAccessorials: newPickUpLocationAccessorials,
      originAccessorialBusinesDockAndForkliftSelected:
        newPickUpLocationAccessorialBusinesDockAndForkliftSelected,
      originLiftgateManuallyDisabled: newPickUpLiftgateManuallyDisabled,
      destinationAccessorialsType: newDropOffLocationAccessorialsType,
      destinationAccessorials: newDropOffLocationAccessorials,
      destinationAccessorialBusinesDockAndForkliftSelected:
        newDropOffLocationAccessorialBusinesDockAndForkliftSelected,
      destinationLiftgateManuallyDisabled: newDropOffLiftgateManuallyDisabled,
    };

    getCarriersItems(
      { ...parentFormikValues, ...newValues },
      parentFormikValues['originCountry'],
      parentFormikValues['destinationCountry'],
      setParentFormikValue,
      router,
    )
      .then((res) => {
        if (res?.error) {
          setQuotesResponseError({ state: true, type: res?.error });

          return;
        }
        setQuotes(res?.quotes);
        setQuotesLoading(false);
        setLocationValidationModalState({ state: false, data: null });
      })
      .catch((err) => {
        console.error(err);
        setQuotesResponseError({ state: true, type: err });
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
        streetAddress2: values.address2From,
        city: values.cityFrom,
        state: values.stateFrom,
        zip: values.zipCodeFrom,
      };
      const dropOffAddress = {
        name: values.companyNameTo,
        streetAddress: values.address1To,
        streetAddress2: values.address2To,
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

        const isResidentialPickUp = result.pickUp.residential;
        const isLimitedAccessPickUp = result.pickUp.limitedAccessPickUp;
        const isDockAccessPickUp = result.pickUp.dockAccess;
        const isCommercialPickUp = result.pickUp.commercial;
        const isForkliftPickUp = result.pickUp.forklift;
        const isAppointmentPickUp = result.pickUp.appointment;
        const isTradeShowPickUp = result.pickUp.tradeShow;

        const isResidentialDelivery = result.dropOff.residential;
        const isLimitedAccessDelivery = result.dropOff.limitedAccessDelivery;
        const isDockAccessDelivery = result.dropOff.dockAccess;
        const isCommercialDelivery = result.dropOff.commercial;
        const isForkliftDelivery = result.dropOff.forklift;
        const isAppointmentDelivery = result.dropOff.appointment;
        const isTradeShowDelivery = result.dropOff.tradeShow;

        let pickUpLocationTypeName = originTypeName;
        let pickUpLocationNewAccessorials: any = [];

        let dropOffLocationTypeName = destinationTypeName;
        let dropOffLocationNewAccessorials: any = [];

        let originMismatchingText = '';
        let destinationMismatchingText = '';

        let originAccessorialsType = parentFormikValues.originAccessorialsType;
        let destinationAccessorialsType = parentFormikValues.destinationAccessorialsType;
        let isOriginAccessorialBusinesDockAndForkliftSelected =
          parentFormikValues.originAccessorialBusinesDockAndForkliftSelected;
        let isDestinationAccessorialBusinesDockAndForkliftSelected =
          parentFormikValues.destinationAccessorialBusinesDockAndForkliftSelected;
        let isOriginLiftgateManuallyDisabled = !!parentFormikValues.originLiftgateManuallyDisabled;
        let isDestinationLiftgateManuallyDisabled =
          !!parentFormikValues.destinationLiftgateManuallyDisabled;

        let pickUpAccessorials = [...originAccessorials];
        let dropOffAccessorials = [...destinationAccessorials];

        function addPickUpLiftgateIfAllowed() {
          if (!isOriginLiftgateManuallyDisabled && !pickUpAccessorials.includes('LFTP')) {
            pickUpLocationNewAccessorials.push('LFTP');
            pickUpAccessorials.push('LFTP');
          }
        }

        function addDropOffLiftgateIfAllowed() {
          if (!isDestinationLiftgateManuallyDisabled && !dropOffAccessorials.includes('LFTD')) {
            dropOffLocationNewAccessorials.push('LFTD');
            dropOffAccessorials.push('LFTD');
          }
        }

        function generateMismatchingText(
          type: string,
          userSelected: string,
          returnedByShiplify: string,
        ) {
          const selectedUserAccessorials =
            type === 'origin' ? originAccessorials : destinationAccessorials;

          const accessorialNames = selectedUserAccessorials.map(
            (accessorial) => accessorialsList.find((item) => item.code === accessorial).name,
          );

          const returnedByShiplifyAccessorials = `${
            isDockAccessPickUp !== 'empty' && isDockAccessPickUp ? 'Dock Access, ' : ''
          }${isForkliftPickUp !== 'empty' && isForkliftPickUp ? 'Forklift, ' : ''}${
            isLimitedAccessPickUp ? 'Limited Access' : ''
          }`;

          return `Pay attention, mismatch! Selected by user: ${userSelected}, ${accessorialNames.join(
            ', ',
          )}. Returned by Shiplify: ${returnedByShiplify}${
            returnedByShiplifyAccessorials ? ', ' : ''
          }${returnedByShiplifyAccessorials}`;
        }

        function removeLocationTypeAccessorial(array: string[], type?: string) {
          const baseAccessorialTypesArray =
            type === 'origin' ? originAccessorialsTypes : destinationAccessorialsTypes;

          const accessorialsToRemove = baseAccessorialTypesArray
            .filter((i) => i.code !== '')
            .map((item) => item.code);

          return array.filter((item) => !accessorialsToRemove.includes(item));
        }

        // origin
        if (isResidentialPickUp && !originAccessorials.includes('REP')) {
          pickUpLocationNewAccessorials.push('REP');
          addPickUpLiftgateIfAllowed();

          pickUpLocationTypeName = RESIDENTIAL;
          isOriginAccessorialBusinesDockAndForkliftSelected = false;
          originAccessorialsType = '55';
        }
        if (
          isResidentialPickUp &&
          originAccessorials.includes('REP') &&
          !pickUpAccessorials.includes('LFTP')
        ) {
          addPickUpLiftgateIfAllowed();
        }

        if (isLimitedAccessPickUp && !originAccessorials.includes('ACHP')) {
          pickUpAccessorials = [...pickUpAccessorials, 'ACHP'];
          pickUpLocationNewAccessorials.push('ACHP');
        }

        if (isAppointmentPickUp && !originAccessorials.includes('APTP')) {
          pickUpAccessorials = [...pickUpAccessorials, 'APTP'];
          pickUpLocationNewAccessorials.push('APTP');
        }

        if (isCommercialPickUp && originMainAccessorial == 'REP') {
          addPickUpLiftgateIfAllowed();

          originMismatchingText = generateMismatchingText('origin', RESIDENTIAL, COMMERCIAL);
        }

        if (
          isCommercialPickUp &&
          originTypeName == BUSINESS_WITH_DOCK_OR_FORKLIFT &&
          isDockAccessPickUp !== 'empty' &&
          !isDockAccessPickUp &&
          isForkliftPickUp !== 'empty' &&
          !isForkliftPickUp
        ) {
          originAccessorialsType = '0';
          pickUpLocationTypeName = BUSINESS_WITHOUT_DOCK_AND_FORKLIFT;
          addPickUpLiftgateIfAllowed();
        }

        if (
          isCommercialPickUp &&
          originTypeName == BUSINESS_WITHOUT_DOCK_AND_FORKLIFT &&
          ((isDockAccessPickUp !== 'empty' && isDockAccessPickUp) ||
            (isForkliftPickUp !== 'empty' && isForkliftPickUp))
        ) {
          addPickUpLiftgateIfAllowed();

          originMismatchingText = generateMismatchingText(
            'origin',
            BUSINESS_WITHOUT_DOCK_AND_FORKLIFT,
            BUSINESS_WITH_DOCK_OR_FORKLIFT,
          );
        }

        if (isTradeShowPickUp && !originAccessorials.includes('EBP')) {
          originMismatchingText = generateMismatchingText(
            'origin',
            pickUpLocationTypeName,
            TRADE_SHOW,
          );
          pickUpLocationTypeName = TRADE_SHOW;
          pickUpAccessorials = removeLocationTypeAccessorial(pickUpAccessorials, 'origin');
          pickUpAccessorials = [...pickUpAccessorials, 'EBP'];
          pickUpLocationNewAccessorials.push('EBP');
          originAccessorialsType = '57';
        }

        if (
          !isDockAccessPickUp &&
          !isForkliftPickUp &&
          originTypeName === BUSINESS_WITH_DOCK_OR_FORKLIFT &&
          !pickUpAccessorials.includes('LFTP')
        ) {
          addPickUpLiftgateIfAllowed();
        }

        // destination
        if (isResidentialDelivery && !destinationAccessorials.includes('RESD')) {
          dropOffLocationNewAccessorials.push('RESD');
          addDropOffLiftgateIfAllowed();

          dropOffLocationTypeName = RESIDENTIAL;
          isDestinationAccessorialBusinesDockAndForkliftSelected = false;
          destinationAccessorialsType = '31';
        }
        if (
          isResidentialDelivery &&
          destinationAccessorials.includes('RESD') &&
          !dropOffAccessorials.includes('LFTD')
        ) {
          addDropOffLiftgateIfAllowed();
        }

        if (isAppointmentDelivery && !destinationAccessorials.includes('APTD')) {
          dropOffAccessorials = [...dropOffAccessorials, 'APTD'];
          dropOffLocationNewAccessorials.push('APTD');
        }

        if (isLimitedAccessDelivery && !destinationAccessorials.includes('ACHD')) {
          dropOffAccessorials = [...dropOffAccessorials, 'ACHD'];
          dropOffLocationNewAccessorials.push('ACHD');
        }

        if (isCommercialDelivery && destinationMainAccessorial == 'RESD') {
          addDropOffLiftgateIfAllowed();

          destinationMismatchingText = generateMismatchingText(
            'destination',
            RESIDENTIAL,
            COMMERCIAL,
          );
        }

        if (
          isCommercialDelivery &&
          destinationTypeName == BUSINESS_WITH_DOCK_OR_FORKLIFT &&
          isDockAccessDelivery !== 'empty' &&
          !isDockAccessDelivery &&
          isForkliftDelivery !== 'empty' &&
          !isForkliftDelivery
        ) {
          destinationAccessorialsType = '0';
          dropOffLocationTypeName = BUSINESS_WITHOUT_DOCK_AND_FORKLIFT;
          addDropOffLiftgateIfAllowed();
        }

        if (
          isCommercialDelivery &&
          destinationTypeName == BUSINESS_WITHOUT_DOCK_AND_FORKLIFT &&
          ((isDockAccessDelivery !== 'empty' && isDockAccessDelivery) ||
            (isForkliftDelivery !== 'empty' && isForkliftDelivery))
        ) {
          addDropOffLiftgateIfAllowed();

          destinationMismatchingText = generateMismatchingText(
            'destination',
            BUSINESS_WITHOUT_DOCK_AND_FORKLIFT,
            BUSINESS_WITH_DOCK_OR_FORKLIFT,
          );
        }

        if (isTradeShowDelivery && !destinationAccessorials.includes('EBD')) {
          destinationMismatchingText = generateMismatchingText(
            'destination',
            dropOffLocationTypeName,
            TRADE_SHOW,
          );
          dropOffLocationTypeName = TRADE_SHOW;
          dropOffAccessorials = removeLocationTypeAccessorial(dropOffAccessorials);
          dropOffAccessorials = [...dropOffAccessorials, 'EBD'];
          dropOffLocationNewAccessorials.push('EBD');
          destinationAccessorialsType = '33';
        }
        if (
          !isDockAccessDelivery &&
          !isForkliftDelivery &&
          destinationTypeName === BUSINESS_WITH_DOCK_OR_FORKLIFT &&
          !dropOffAccessorials.includes('LFTD')
        ) {
          addDropOffLiftgateIfAllowed();
        }

        if (pickUpLocationNewAccessorials.length || dropOffLocationNewAccessorials.length) {
          function filterAccessorialAndExtractName(item: string) {
            return accessorialsList.find((accessorial) => accessorial.code === item)?.name;
          }

          const pickUpItems = pickUpLocationNewAccessorials.map(filterAccessorialAndExtractName);
          const dropOffItems = dropOffLocationNewAccessorials.map(filterAccessorialAndExtractName);

          // remove REP from pickUpAccessorials as it already added as originAccessorialsType
          pickUpAccessorials = pickUpAccessorials.filter((item) => item !== 'REP');
          // remove RESD from dropOffAccessorials as it already added as destinationAccessorialsType
          dropOffAccessorials = dropOffAccessorials.filter((item) => item !== 'RESD');

          setLocationValidationModalState({
            state: true,
            data: {
              pickUp: {
                accessorialsType: originAccessorialsType,
                accessorialBusinesDockAndForkliftSelected:
                  isOriginAccessorialBusinesDockAndForkliftSelected,
                liftgateManuallyDisabled: isOriginLiftgateManuallyDisabled,
                newAccessorials: pickUpAccessorials,
                mismatchingText: originMismatchingText,
              },

              dropOff: {
                accessorialsType: destinationAccessorialsType,
                accessorialBusinesDockAndForkliftSelected:
                  isDestinationAccessorialBusinesDockAndForkliftSelected,
                liftgateManuallyDisabled: isDestinationLiftgateManuallyDisabled,
                newAccessorials: dropOffAccessorials,
                mismatchingText: destinationMismatchingText,
              },
              pickUpItems,
              dropOffItems,
            },
          });

          return;
        }
        if (
          !pickUpLocationNewAccessorials.length &&
          !dropOffLocationNewAccessorials.length &&
          (pickUpLocationTypeName !== originTypeName ||
            dropOffLocationTypeName !== destinationTypeName)
        ) {
          setParentFormikValue('originLocationMismatchingText', originMismatchingText);
          setParentFormikValue('destinationLocationMismatchingText', destinationMismatchingText);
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

  const closeLocationValidationModal = useCallback(() => {
    setLocationValidationModalState({ state: false, data: null });
  }, [setLocationValidationModalState]);
  return {
    getInitialValues,
    onFormSubmit,
    locationValidationModalState,
    reRunQuoteRates,
    closeLocationValidationModal,
  };
};
