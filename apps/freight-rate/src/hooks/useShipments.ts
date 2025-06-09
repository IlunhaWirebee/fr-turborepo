import { ShipmentCreationLoadingType } from '@/@types/QuoteForm';
import { CreateTaiShipmentBody } from '@/@types/TAI';
import { accessorialsList } from '@/constants/Accessorials';
import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';
import { fetcher } from '@/lib/fetcher';
import { calcDeliveryDate, getISODateWithoutTimeZone, getPackagingName } from '@/lib/helpers';
import { ApiService } from '@/lib/services';
import { alertState } from '@/states';
import { format } from 'date-fns';
import { useRouter } from 'next/router';
import { useSetRecoilState } from 'recoil';
import useSWR, { mutate, useSWRConfig } from 'swr';

const ADDITIONAL_LINE_CHARGE_CODE = 'ALC';
const MISCELLANEOUS_CODE = 'MISC';
const MISCELLANEOUS_CHARGE_CODE = 'MISCC';

export const useShipments = () => {
  const router = useRouter();
  const { cache } = useSWRConfig();
  const setAlertState = useSetRecoilState(alertState);
  const checkIfShipmentCreated = async (quoteId: string) => {
    return await ApiService.get(`/api/v2/get/checkIfShipmentCreated/${quoteId}`);
  };
  const sendErrorMessageToTeam = async (shipmentBody: any) => {
    return await ApiService.post('/api/v2/post/sendErrorMessageToTeam', {
      shipmentBody,
    });
  };

  const createShipment = async ({
    formData,
    customerId,
    paymentIntent,
    setShipmentLoadingState,
    setShipmentLoadingType,
    stripePaymentType,
    paymentTerms,
    isNetPayment,
  }: {
    formData: any;
    customerId: string;
    paymentIntent: any;
    setShipmentLoadingState: (val: boolean) => void;
    setShipmentLoadingType: (val: ShipmentCreationLoadingType) => void;
    stripePaymentType?: string;
    paymentTerms?: string;
    isNetPayment?: boolean;
  }) => {
    function getPackagingType(packagingNumber, units) {
      if (packagingNumber.includes('120')) {
        return 'Pallet';
      }
      return getPackagingName(packagingNumber, units);
    }

    const commodities = formData.lineItems.map((lineItem) => {
      return {
        shipmentCommodityId: 0,
        handlingQuantity: lineItem.quantity,
        packagingType: getPackagingType(lineItem.packaging, formData.units),
        length: lineItem.length,
        width: lineItem.width,
        height: lineItem.height,
        weightTotal: lineItem.weight * lineItem.quantity,
        hazardousMaterial: lineItem.hazardousMaterials,
        piecesTotal: lineItem.quantity,
        freightClass: lineItem.freightClass === '0' ? 'No Class' : lineItem.freightClass,
        nmfc: lineItem.nmfc,
        description: lineItem.itemDescription,
        additionalMarkings: '',
        unNumber: lineItem.UNNumber,
        packingGroup: '',
        referenceNumber: '',
        hazmatCustomClassDescription: '',
        hazmatPieceDescription: '',
        harmonizedCode: '',
        hazardClasses: [],
      };
    });
    const filteredAccessorialCodes = formData.carrierItem.priceAccessorials.filter(
      (accessorial) => {
        return accessorial.accessorialCode !== ADDITIONAL_LINE_CHARGE_CODE;
      },
    );

    const accessorialCodes = filteredAccessorialCodes.map((accessorial) => {
      return {
        code:
          accessorial.accessorialCode === MISCELLANEOUS_CODE
            ? MISCELLANEOUS_CHARGE_CODE
            : accessorial.accessorialCode,
        name: accessorialsList.find(
          (accessorialsListItem) => accessorialsListItem.code === accessorial.accessorialCode,
        )?.name,
      };
    });

    const shipmentBody: CreateTaiShipmentBody = {
      customerReferenceNumber: '',
      shipmentId: 0,
      tariffDescription: formData.carrierItem.tariffDescription,
      allowNewShipmentNotifications: true,
      isCommitted: true,
      rateShipment: true,
      carrierSCAC: formData.carrierItem.carrierSCAC,
      amount: 0,
      mileage: 0,
      customerId,
      shipmentType: formData.shipmentType,
      stackable: formData.stackable,
      trailerType: 'None',
      trailerSize: 'Full',
      weightUnits: formData.units === 'in/lb' ? 'lbs' : 'kg',
      dimensionUnits: formData.units === 'in/lb' ? 'in' : 'cm',
      serviceLevel: formData.carrierItem.serviceLevel,
      importExport: 'Import',
      shipmentReferenceNumbers: [],
      stops: [
        {
          shipmentStopId: 0,
          companyName: formData.shipmentDetails.companyNameFrom,
          streetAddress: formData.shipmentDetails.address1From,
          streetAddressTwo: formData.shipmentDetails.address2From,
          city: formData.shipmentDetails.cityFrom,
          state: formData.shipmentDetails.stateFrom,
          zipCode: formData.shipmentDetails.zipCodeFrom,
          country: formData.originCountry === 1 ? 'USA' : 'Canada',
          contactName: `${formData.shipmentDetails.firstNameFrom} ${formData.shipmentDetails.lastNameFrom}`,
          phone: formData.shipmentDetails.phoneFrom,
          email: formData.shipmentDetails.emailFrom,
          instructions:
            formData.originAccessorialsType === '68'
              ? `MAWB Number: ${formData?.mawbNumber}, HAWB Number: ${
                  formData?.hawbNumber
                }, Load Release Number: ${formData?.loadReleaseNumber}, Last Free Day: ${
                  formData?.lastFreeDay
                    ? format(new Date(formData?.lastFreeDay), 'MMM d, yyyy')
                    : ''
                }`
              : '',
          notes: formData.originLocationMismatchingText
            ? formData.originLocationMismatchingText
            : '',
          airportOrTerminalCode: '',
          estimatedReadyDateTime: getISODateWithoutTimeZone(formData.shipmentDetails.timeFrom),
          estimatedCloseDateTime: getISODateWithoutTimeZone(formData.shipmentDetails.timeTo),
          stopType: FIRST_PICKUP,
          shipmentStopReferenceNumbers: [],
        },
        {
          shipmentStopId: 0,
          companyName: formData.shipmentDetails.companyNameTo,
          streetAddress: formData.shipmentDetails.address1To,
          streetAddressTwo: formData.shipmentDetails.address2To,
          city: formData.shipmentDetails.cityTo,
          state: formData.shipmentDetails.stateTo,
          zipCode: formData.shipmentDetails.zipCodeTo,
          country: formData.originCountry === 1 ? 'USA' : 'Canada',
          contactName: `${formData.shipmentDetails.firstNameTo} ${formData.shipmentDetails.lastNameTo}`,
          phone: formData.shipmentDetails.phoneTo,
          email: formData.shipmentDetails.emailTo,
          instructions: '',
          notes: formData.destinationLocationMismatchingText
            ? formData.destinationLocationMismatchingText
            : '',
          airportOrTerminalCode: '',
          estimatedCloseDateTime: calcDeliveryDate(
            new Date(formData.shipmentDetails.timeTo),
            formData.carrierItem.transitTime,
          ).toISOString(),
          stopType: LAST_DROP,
          shipmentStopReferenceNumbers: [],
        },
      ],
      commodities,
      accessorialCodes,
      shipmentAlerts: [],
      driverCellPhoneNumber: '',
      hazmatEmergencyContactNumber: '',
    };

    const accessorialsSum =
      formData.carrierItem.priceAccessorials.length &&
      formData.carrierItem.priceAccessorials.reduce((total, currentValue) => {
        return total + currentValue.accessorialPrice;
      }, 0);

    const carrierRate = {
      priceTotal: formData.carrierItem.priceTotal,
      priceLineHaul: formData.carrierItem.priceLineHaul,
      priceFuelSurcharge: formData.carrierItem.priceFuelSurcharge,
      accessorialsSum,
    };
    try {
      await ApiService.post(
        '/api/v2/post/createShipment',
        {
          shipmentBody,
          quoteId: formData.id,
          carrierRate,
          paymentIntent: paymentIntent ?? null,
          stripePaymentType,
          getQuoteRateRequest: formData.getQuoteRateRequest,
          getQuoteRateResponse: formData.getQuoteRateResponse,
          disclaimerId: formData.disclaimerId,
          paymentTerms: paymentTerms,
          isNetPayment,
        },
        {
          timeout: 60000,
        },
      );
      const maxQuantityOfMilliseconds = 110_000;
      const maxQuantityOfMillisecondsForHappyFlow = 30_000;
      let currentMillisecondsDelay = 1000;

      let isValidResponse = false;
      while (!isValidResponse && currentMillisecondsDelay < maxQuantityOfMilliseconds) {
        if (currentMillisecondsDelay >= maxQuantityOfMillisecondsForHappyFlow) {
          setShipmentLoadingType(ShipmentCreationLoadingType.ShipmentLoadingMoreThan60s);
        }
        const { isShipmentCreated } = await checkIfShipmentCreated(formData.id);
        if (isShipmentCreated) {
          isValidResponse = true;

          router.push('/dashboard/all-shipments').then(() => {
            setShipmentLoadingState(false);
            cache.delete('/api/v2/get/getShipments');
            mutate('/api/v2/get/getShipments');
          });

          return;
        }
        currentMillisecondsDelay += 2000;
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }

      if (!isValidResponse && currentMillisecondsDelay >= maxQuantityOfMilliseconds) {
        setShipmentLoadingType(ShipmentCreationLoadingType.Error);
        sendErrorMessageToTeam({ shipmentBody });
      }
    } catch (error: any) {
      console.error('error', error);
      setShipmentLoadingState(false);
      setAlertState({ show: true, text: 'Error while creating shipment' });
    }
  };
  const getAllShipments = () => {
    const { data, error, isLoading } = useSWR<{ shipmentsList: any }>(
      `/api/v2/get/getShipments`,
      fetcher,
      {
        revalidateOnFocus: false,
      },
    );

    return { isLoading, shipmentsList: data?.shipmentsList || [], error };
  };
  return { createShipment, getAllShipments };
};
