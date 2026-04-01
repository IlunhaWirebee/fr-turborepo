import { ShippingRequest } from '@/@types/TAI';
import { accessorialsList } from '@/constants/Accessorials';
import { useTAI } from './useTAI';
import { useGetLocationData } from './useGetLocationData';
import { inLbFormWeightUnitsValue } from '@/components/LineItems/Constants';
import { useRouter } from 'next/router';
import { ApiService } from '@/lib/services';
import { useMemo } from 'react';
import { axiosTimeoutError, serverError } from '@/features/GetAQuoteFeature/components/Constants';

const { getQuoteRate } = useTAI();
const { getDistanceMatrixFromGoogle, getTaiLocation } = useGetLocationData();

function saveQueryToUrl(values, router) {
  if (router.query?.quoteId && router.query?.quoteAction) {
    router.push(
      {
        pathname: '/get-a-quote',
        query: {
          quoteId: router.query.quoteId,
          quoteAction: router.query.quoteAction,
          origin: values.origin,
          originZip: values.originZip,
          originCity: values.originCity,
          originState: values.originState,
          destination: values.destination,
          destinationZip: values.destinationZip,
          destinationCity: values.destinationCity,
          destinationState: values.destinationState,
        },
      },
      undefined,
      { shallow: true },
    );
    return;
  }
  router.push(
    {
      pathname: '/get-a-quote',
      query: {
        origin: values.origin,
        originZip: values.originZip,
        originCity: values.originCity,
        originState: values.originState,
        destination: values.destination,
        destinationZip: values.destinationZip,
        destinationCity: values.destinationCity,
        destinationState: values.destinationState,
      },
    },
    undefined,
    { shallow: true },
  );
}
export const getCarriersItems = async (
  values,
  originCountry,
  destinationCountry,
  setFieldValue,
  router,
): Promise<any> => {
  saveQueryToUrl(values, router);
  const palletValue = '120';
  const commodities = values.lineItems.map((lineItem) => {
    const packaging = lineItem.packaging.includes(palletValue) ? palletValue : lineItem.packaging;
    return {
      HandlingQuantity: lineItem.quantity,
      PackagingType: packaging,
      Length: lineItem.length,
      Width: lineItem.width,
      Height: lineItem.height,
      WeightTotal: lineItem.weight * lineItem.quantity,
      HazardousMaterial: lineItem.hazardousMaterials,
      PiecesTotal: lineItem.quantity,
      FreightClass: lineItem.freightClass,
      NMFC: lineItem.nmfc,
      Description: lineItem.itemDescription,
      UNNumber: lineItem?.UNNumber,
      PackingGroup: lineItem.packingGroup,
    };
  });

  const lbTaiWeightUnitsValue = 'lbs';
  const kgTaiWeightUnitsValue = 'kg';
  const inTaiDimensionUnitsValue = 'in';
  const cmTaiDimensionUnitsValue = 'cm';
  const customerReferenceNumber = process.env.NEXT_PUBLIC_TAI_ADMIN_CUSTOMER_REF_NUMBER || '';

  const locationTypeOriginAccessorial = getAccessorialCode(values.originAccessorialsType);
  const locationTypeDestinationAccessorial = getAccessorialCode(values.destinationAccessorialsType);

  // remove pallet jack accessorials from array
  const originAndDestinationAccessorials = [
    ...values.originAccessorials,
    ...values.destinationAccessorials,
  ].filter((accessorial) => {
    return accessorial !== 'PLTJACKD' && accessorial !== 'PLTJACKP';
  });

  const hazardousMaterialsIsChecked = values.lineItems.some(
    (lineItem) => lineItem.hazardousMaterials === true,
  );

  const shippingRequestBody: ShippingRequest = {
    OriginZipCode: values.originZip,
    OriginCountry: originCountry,
    DestinationZipCode: values.destinationZip,
    DestinationCountry: destinationCountry,
    Commodities: commodities,
    WeightUnits:
      values.units === inLbFormWeightUnitsValue ? lbTaiWeightUnitsValue : kgTaiWeightUnitsValue,
    DimensionUnits:
      values.units === inLbFormWeightUnitsValue
        ? inTaiDimensionUnitsValue
        : cmTaiDimensionUnitsValue,
    AccessorialCodes: [
      ...new Set([
        ...originAndDestinationAccessorials,
        ...(locationTypeOriginAccessorial ? [locationTypeOriginAccessorial] : []),
        ...(locationTypeDestinationAccessorial ? [locationTypeDestinationAccessorial] : []),
        ...(hazardousMaterialsIsChecked ? ['HAZP'] : []),
      ]),
    ],
    LegacySupport: false,
    CustomerReferenceNumber: customerReferenceNumber,
  };
  try {
    const [distanceMatrixResponse, quoteRates] = await Promise.all([
      getDistanceMatrixFromGoogle(
        `${values.originPositions.lat} ${values.originPositions.lng}`,
        `${values.destinationPositions.lat} ${values.destinationPositions.lng}`,
      ),
      getQuoteRate(shippingRequestBody),
    ]);

    const { rows, status } = distanceMatrixResponse;
    if (status && rows.length && rows[0]?.elements[0]?.distance?.text) {
      setFieldValue('distance', rows[0].elements[0].distance.text);
    }
    setFieldValue('getQuoteRateRequest', {
      shippingRequestBody,
      createdAt: new Date().toISOString(),
    });
    setFieldValue('getQuoteRateResponse', { quoteRates, createdAt: new Date().toISOString() });
    return quoteRates;
  } catch (error: any) {
    if (error.code === axiosTimeoutError) {
      return { error: error.code };
    }
    return { error: true };
  }
};
export const useGetAQuoteFeature = () => {
  const router = useRouter();

  const onFormSubmit = async (
    values,
    setFieldValue,
    setFieldError,
    setLoading,
    setQuotesEmptyState,
    setQuotesResponseError,
    setQuotes,
    setCurrentTabStep,
    user,
  ) => {
    setLoading(true);
    setQuotesEmptyState(false);
    try {
      if (!values.originZip) {
        setFieldError('origin', 'Required');
        setLoading(false);
        return;
      }
      if (!values.destinationZip) {
        setFieldError('destination', 'Required');
        setLoading(false);
        return;
      }

      const [originCountry, destinationCountry] = await Promise.all([
        getTaiLocation(values.originZip),
        getTaiLocation(values.destinationZip),
      ]);

      if (!originCountry) {
        setFieldError('origin', 'Please enter valid zip');
        setLoading(false);
        return;
      }

      if (!destinationCountry) {
        setFieldError('destination', 'Please enter valid zip');
        setLoading(false);
        return;
      }
      setFieldValue('originCountry', originCountry.country);
      setFieldValue('destinationCountry', destinationCountry.country);

      const carriersItemsResponse = await getCarriersItems(
        values,
        originCountry.country,
        destinationCountry.country,
        setFieldValue,
        router,
      );
      if (carriersItemsResponse?.error) {
        if (carriersItemsResponse.error === axiosTimeoutError) {
          setQuotesResponseError({ state: true, type: axiosTimeoutError });
          return;
        }

        setQuotesResponseError({ state: true, type: serverError });
        return;
      }

      saveLineItemsToCatalog(values.lineItems, user, setFieldValue);

      if (carriersItemsResponse?.quotes && carriersItemsResponse?.quotes.length) {
        setQuotes(carriersItemsResponse.quotes);
        setCurrentTabStep(2);
        window.scrollTo({ top: 0 });
      }
      if (carriersItemsResponse?.quotes.length === 0) {
        setQuotesEmptyState(true);
      }
      setLoading(false);
    } catch (error) {
      console.error('error', error);
      setQuotesResponseError({ state: true, type: serverError });
    }
  };

  return { onFormSubmit, getAccessorialCode };
};

const saveLineItemsToCatalog = (lineItems, user, setFieldValue) => {
  if (!user) {
    return;
  }
  const lineItemsToSave = lineItems.filter((lineItem) => {
    return lineItem.saveToCatalog && !lineItem.itemSavedToCatalog;
  });
  if (!lineItemsToSave.length) {
    return;
  }

  lineItemsToSave.forEach((lineItem) => {
    ApiService.post('/api/v2/post/createItemCatalog', lineItem);
  });

  lineItems.forEach((lineItem, index) => {
    if (lineItem.saveToCatalog) {
      setFieldValue(`lineItems.${index}.itemSavedToCatalog`, true);
    }
  });
};
export const useGetSavedQuotes = async (
  user,
  query,
  setIsDataLoading,
  setValues,
  defaultUnits,
  submitForm,
) => {
  const router = useRouter();
  useMemo(() => {
    if (!user || !query?.quoteId || !query?.quoteAction) {
      return;
    }
    const isExpired = query.quoteAction === 'expired';

    try {
      ApiService.get(`/api/v2/get/getQuote/${query.quoteId}`).then(async (data) => {
        if (!data?.quote) {
          setIsDataLoading(false);
          return;
        }
        const { quote } = data;

        const locationTypesSelected =
          quote.originAccessorialsType && quote.destinationAccessorialsType;

        await setValues({
          ...quote,
          units: defaultUnits,
          pickUpDate: isExpired ? '' : quote.pickUpDate,
          originPositions: {
            lat: quote.originPositionsLatitude,
            lng: quote.originPositionsLongitude,
          },
          destinationPositions: {
            lat: quote.destinationPositionsLatitude,
            lng: quote.destinationPositionsLongitude,
          },
          lineItems: quote.itemCatalog?.map((item) => {
            return { ...item, saveToCatalog: false, itemSavedToCatalog: false };
          }),
          'sort-by': 'best-price',
          'filter-by-guaranteed': '',
          shipmentDetails: '',
          mawbNumber: quote?.mawbNumber || '',
          hawbNumber: quote?.hawbNumber || '',
          loadReleaseNumber: quote?.loadReleaseNumber || '',
          lastFreeDay: quote?.lastFreeDay || '',
          originLiftgateManuallyDisabled: quote?.originLiftgateManuallyDisabled ?? false,
          destinationLiftgateManuallyDisabled: quote?.destinationLiftgateManuallyDisabled ?? false,
        });

        await new Promise((resolve) => setTimeout(resolve, 500));

        setIsDataLoading(false);
        if (isExpired || !locationTypesSelected) {
          return;
        }
        await submitForm();
      });
    } catch (error) {
      setIsDataLoading(false);
      console.error('error', error);
    }
  }, [router.isReady]);
};
export const useGetLineItemFromUrl = (query, values, setValues) => {
  useMemo(() => {
    const validateQuery = (query) => {
      const lineItemKeys = [
        'weight',
        'quantity',
        'packaging',
        'length',
        'width',
        'height',
        'freightClass',
        'hazardousMaterials',
      ];
      if (!query) {
        return false;
      }

      return lineItemKeys.every((key) => {
        return query[key] !== undefined;
      });
    };
    const isValidQuery = validateQuery(query);

    if (!isValidQuery) {
      return;
    }

    setValues({
      ...values,
      lineItems: [
        {
          itemDescription: '',
          nmfc: '',
          weight: parseInt(query.weight),
          quantity: parseInt(query.quantity),
          packaging: query.packaging,
          length: parseInt(query?.length),
          width: parseInt(query?.width),
          height: parseInt(query?.height),
          freightClass: query?.freightClass,
          hazardousMaterials: JSON.parse(query?.hazardousMaterials),
          UNNumber: query?.UNNumber,
          packingGroup: query?.packingGroup || undefined,
          saveToCatalog: true,
          itemSavedToCatalog: false,
        },
      ],
    });
  }, []);
};
export function getAccessorialCode(accessorialsType) {
  if (accessorialsType !== '0' && accessorialsType !== '1') {
    const accessorialsItem = accessorialsList.find(
      (item) => item.id === parseInt(accessorialsType),
    );
    return accessorialsItem?.code || '';
  }
  return '';
}
