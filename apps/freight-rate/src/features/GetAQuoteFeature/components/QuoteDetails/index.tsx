import {
  inLbFormWeightUnitsValue,
  packagingListForCmKg,
  packagingListForInLb,
} from '@/components/LineItems/Constants';
import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { ShipmentType } from '@/components/Shared/ShipmentType';
import { HeadingSmall } from '@/components/Typography/HeadingSmall';
import { TextRegular } from '@/components/Typography/TextRegular';
import { getPackagingNames } from '@/hooks/usePackagingChange';
import { useQuoteDetailsAccessorial } from '@/hooks/useQuoteDetailsAccessorial';
import { formatDeliveryDate } from '@/lib/helpers';
import { DirectionsRenderer, GoogleMap } from '@react-google-maps/api';
import { format } from 'date-fns';
import { useFormikContext } from 'formik';
import { ReactNode, useEffect, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/Shared/Accordion';
import { Button } from '@/components/Shared/Button';
import { Amount } from '@/components/Shared/Amount';
import { cn } from '@/lib/utils';

export const QuoteDetails = ({
  setCurrentTabStep,
  values,
  showCarrierData = false,
  showAddress1 = false,
  shopPickUpTime = false,
}) => {
  const { setFieldValue } = useFormikContext();

  const { originAccessorials, destinationAccessorials } = useQuoteDetailsAccessorial(values);

  return (
    <>
      <div className="border rounded-xl border-gray-300 bg-white shadow-main sticky top-3">
        <QuoteFlexWrapper className="py-5 px-6  border-b-[1px] border-gray-300 " id="select-quotes">
          <div className="text-lg text-gray-900 font-semibold">Quote details</div>
          <Button
            variant={'tertiary'}
            className="px-12"
            onClick={() => {
              setCurrentTabStep(1);
              setFieldValue('sort-by', 'best-price');
              setFieldValue('filter-by-guaranteed', '');
              window.scrollTo({ top: 0 });
            }}
          >
            Edit
          </Button>
        </QuoteFlexWrapper>

        <div className="pt-5 px-6 pb-6">
          <HeadingSmall textContent={'Location'} className="mb-2" />
          <QuoteFlexWrapper>
            <TextRegular textContent="Shipping type" variant={'gray'} size={'small'} />

            <ShipmentType shipmentType={values['shipmentType']} className="w-[37px] uppercase" />
          </QuoteFlexWrapper>
          <QuoteFlexWrapper>
            <TextRegular textContent="Pickup date" variant={'gray'} size={'small'} />
            <TextRegular
              textContent={format(new Date(values['pickUpDate']), 'PP')}
              size={'small'}
            />
          </QuoteFlexWrapper>
          {shopPickUpTime && (
            <PickUpTime
              pickUpOpenTime={format(new Date(values.shipmentDetails['timeFrom']), 'h:mm aa')}
              pickUpCloseTime={format(new Date(values.shipmentDetails['timeTo']), 'h:mm aa')}
            />
          )}
          <QuoteFlexWrapper>
            <TextRegular textContent="Pickup Location" variant={'gray'} size={'small'} />
            <TextRegular textContent={values['origin']} size={'small'} />
          </QuoteFlexWrapper>
          {showAddress1 && (
            <QuoteFlexWrapper>
              <TextRegular textContent="Address 1" variant={'gray'} size={'small'} />
              <TextRegular textContent={values['shipmentDetails']?.address1From} size={'small'} />
            </QuoteFlexWrapper>
          )}
          {originAccessorials && originAccessorials?.length > 0 && (
            <QuoteFlexWrapper className="items-start">
              <TextRegular textContent="Accessorials" variant={'gray'} size={'small'} />

              <div className="max-w-[200px] text-right">
                {originAccessorials.map((accessorialValue, index) => {
                  return (
                    <div key={index}>
                      <TextRegular
                        textContent={accessorialValue}
                        className="inline-block"
                        size={'small'}
                      />
                      {index !== originAccessorials.length - 1 && ', '}
                    </div>
                  );
                })}
              </div>
            </QuoteFlexWrapper>
          )}

          <QuoteFlexWrapper>
            <TextRegular textContent="Drop-off Location" variant={'gray'} size={'small'} />
            <TextRegular textContent={values['destination']} size={'small'} />
          </QuoteFlexWrapper>
          {showAddress1 && (
            <QuoteFlexWrapper>
              <TextRegular textContent="Address 1" variant={'gray'} size={'small'} />
              <TextRegular textContent={values['shipmentDetails']?.address1To} size={'small'} />
            </QuoteFlexWrapper>
          )}
          {destinationAccessorials && destinationAccessorials?.length > 0 && (
            <QuoteFlexWrapper className="items-start">
              <TextRegular textContent="Accessorials" variant={'gray'} size={'small'} />

              <div className="max-w-[200px] text-right">
                {destinationAccessorials.map((accessorialValue, index) => {
                  return (
                    <div key={index}>
                      <TextRegular
                        textContent={accessorialValue}
                        className="inline-block"
                        size={'small'}
                      />
                      {index !== destinationAccessorials.length - 1 && ', '}
                    </div>
                  );
                })}
              </div>
            </QuoteFlexWrapper>
          )}
          <QuoteFlexWrapper>
            <TextRegular textContent="Total miles" variant={'gray'} size={'small'} />
            <TextRegular textContent={values['distance']} size={'small'} />
          </QuoteFlexWrapper>

          <QuoteMainMap
            origin={values['originPositions']}
            destination={values['destinationPositions']}
          />
          <QuoteLineItem
            lineItems={values['lineItems']}
            units={values['units']}
            stackable={values['stackable']}
          />

          {showCarrierData && values['carrierItem'] && (
            <>
              <HorizontalLine className="mb-4" />
              <QuoteFlexWrapper>
                <TextRegular textContent="Carrier name:" variant={'gray'} size={'small'} />
                <TextRegular
                  textContent={values['carrierItem'].carrierName}
                  size={'small'}
                  className="text-right"
                />
              </QuoteFlexWrapper>

              <QuoteFlexWrapper>
                <TextRegular textContent="Delivery date" variant={'gray'} size={'small'} />
                <TextRegular
                  textContent={
                    formatDeliveryDate(
                      values['carrierItem'].transitTime,
                      new Date(values['pickUpDate']),
                    ).date
                  }
                  size={'small'}
                />
              </QuoteFlexWrapper>
              <QuoteFlexWrapper>
                <TextRegular textContent="Est. Transit Time:" variant={'gray'} size={'small'} />
                <TextRegular
                  textContent={
                    values['carrierItem'].transitTime === 0
                      ? 'N/A'
                      : values['carrierItem'].transitTime === 1
                      ? '1 day'
                      : `${values['carrierItem'].transitTime} days`
                  }
                  size={'small'}
                />
              </QuoteFlexWrapper>

              {/* <QuoteFlexWrapper>
                <TextRegular textContent="Declared value:" variant={'gray'} size={'small'} />
                <TextRegular
                  textContent={
                    !values['insuranceData'].declaredValue ? (
                      'N/A'
                    ) : (
                      <BankAccount.Amount
                        amount={values['insuranceData'].declaredValue as number}
                      />
                    )
                  }
                  size={'small'}
                />
              </QuoteFlexWrapper> */}
              <QuoteFlexWrapper>
                <TextRegular textContent="Total pricing:" variant={'gray'} size={'small'} />
                <TextRegular
                  textContent={<Amount amount={values['carrierItem'].priceTotal as number} />}
                  size={'small'}
                />
              </QuoteFlexWrapper>
            </>
          )}
        </div>
      </div>
    </>
  );
};

const QuoteMainMap = ({ origin, destination }) => {
  const [response, setResponse] = useState(null);

  const centerLat = (origin.lat + destination.lat) / 2;
  const centerLng = (origin.lng + destination.lng) / 2;

  const center = { lat: centerLat, lng: centerLng };

  const defaultMapOptions = {
    fullscreenControl: false,
    disableDefaultUI: true,
    mapTypeControl: false,
  };

  const maxRetries = 2;

  const directionsCallback = (result, retryCount) => {
    if (result === null) {
      return;
    }
    if (result.status === 'OK') {
      setResponse(result);
      return;
    }
    if (result.status === 'UNKNOWN_ERROR' && retryCount < maxRetries) {
      setTimeout(() => {
        const directionsService = new window.google.maps.DirectionsService();
        directionsService.route(
          {
            origin: origin,
            destination: destination,
            travelMode: google.maps.TravelMode.DRIVING,
          },
          (result) => directionsCallback(result, retryCount + 1),
        );
      }, 500);
    } else {
      console.error('An error ocurred', result);
    }
  };

  useEffect(() => {
    const directionsService = new window.google.maps.DirectionsService();

    directionsService.route(
      {
        origin: origin,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result) => directionsCallback(result, 0),
    );
  }, []);

  return (
    <>
      {response !== null && (
        <GoogleMap
          zoom={7}
          mapContainerClassName="w-full h-[140px] rounded-lg overflow-hidden my-4"
          mapContainerStyle={{
            WebkitBackfaceVisibility: 'hidden',
            WebkitTransform: 'translate3d(0, 0, 0)',
          }}
          options={defaultMapOptions}
          center={center}
        >
          <DirectionsRenderer
            directions={response}
            options={{
              polylineOptions: {
                strokeColor: 'blue',
              },
            }}
          />
        </GoogleMap>
      )}
    </>
  );
};

const QuoteLineItem = ({ lineItems, units, stackable }) => {
  const values = lineItems.map((item, index) => `item-${index + 1}`);

  const getPackagingNameByValue = (value, units) => {
    if (units === inLbFormWeightUnitsValue) {
      return packagingListForInLb.find((item) => item.value === value)?.label;
    }
    return packagingListForCmKg.find((item) => item.value === value)?.label;
  };

  return (
    <>
      <Accordion type="multiple" defaultValue={values}>
        {lineItems &&
          lineItems.map((lineItem, index) => {
            const packingName = getPackagingNameByValue(lineItem['packaging'], units);

            const { selectedPackagingNameInPlural, selectedPackagingNameInSingular } =
              getPackagingNames(lineItems, index);
            return (
              <AccordionItem
                value={`item-${index + 1}`}
                key={index}
                className="py-4 data-[state=open]:pb-0 last:border-none"
              >
                <AccordionTrigger className="p-0">
                  <HeadingSmall textContent={`Item ${index + 1}`}></HeadingSmall>
                </AccordionTrigger>
                <AccordionContent className="pt-2" childrenClassName="last:pb-0">
                  <QuoteFlexWrapper>
                    <TextRegular textContent="Item description:" variant={'gray'} size={'small'} />
                    <TextRegular textContent={lineItem['itemDescription']} size={'small'} />
                  </QuoteFlexWrapper>

                  <QuoteFlexWrapper>
                    <TextRegular textContent="Packing:" variant={'gray'} size={'small'} />
                    <TextRegular textContent={packingName || ''} size={'small'} />
                  </QuoteFlexWrapper>
                  <QuoteFlexWrapper>
                    <TextRegular
                      textContent={`Dimension (LxWxH), ${
                        units === inLbFormWeightUnitsValue ? 'in' : 'cm'
                      }:`}
                      variant={'gray'}
                      size={'small'}
                    />
                    <TextRegular
                      textContent={
                        units === inLbFormWeightUnitsValue
                          ? `(${lineItem['length']}”x ${lineItem['width']}”x ${lineItem['height']}”)`
                          : `(${lineItem['length']}x ${lineItem['width']}x ${lineItem['height']}) cm`
                      }
                      size={'small'}
                    />
                  </QuoteFlexWrapper>

                  <QuoteFlexWrapper>
                    <TextRegular
                      textContent={`Weight of 1 ${selectedPackagingNameInSingular}, ${
                        units === inLbFormWeightUnitsValue ? 'lb' : 'kg'
                      }:`}
                      variant={'gray'}
                      size={'small'}
                    />
                    <TextRegular textContent={lineItem['weight']} size={'small'} />
                  </QuoteFlexWrapper>
                  <QuoteFlexWrapper>
                    <TextRegular
                      textContent={`Quantity of ${selectedPackagingNameInPlural}:`}
                      variant={'gray'}
                      size={'small'}
                    />
                    <TextRegular textContent={lineItem['quantity']} size={'small'} />
                  </QuoteFlexWrapper>
                  <QuoteFlexWrapper>
                    <TextRegular textContent="Freight class:" variant={'gray'} size={'small'} />
                    <TextRegular textContent={lineItem['freightClass']} size={'small'} />
                  </QuoteFlexWrapper>

                  <QuoteFlexWrapper>
                    <TextRegular
                      textContent="Hazardous materials:"
                      variant={'gray'}
                      size={'small'}
                    />
                    <TextRegular
                      textContent={lineItem['hazardousMaterials'] ? 'Yes' : 'No'}
                      size={'small'}
                    />
                  </QuoteFlexWrapper>
                  {lineItem['hazardousMaterials'] && !!lineItem['UNNumber'] && (
                    <>
                      <QuoteFlexWrapper>
                        <TextRegular textContent="UN Number:" variant={'gray'} size={'small'} />
                        <TextRegular textContent={lineItem['UNNumber']} size={'small'} />
                      </QuoteFlexWrapper>
                    </>
                  )}
                  <QuoteFlexWrapper>
                    <TextRegular textContent="Stackable:" variant={'gray'} size={'small'} />
                    <TextRegular textContent={stackable ? 'Yes' : 'No'} size={'small'} />
                  </QuoteFlexWrapper>
                  {!!lineItem['nmfc'] && (
                    <QuoteFlexWrapper>
                      <TextRegular textContent="NMFC:" variant={'gray'} size={'small'} />
                      <TextRegular textContent={lineItem['nmfc']} size={'small'} />
                    </QuoteFlexWrapper>
                  )}
                </AccordionContent>
              </AccordionItem>
            );
          })}
      </Accordion>
    </>
  );
};

const QuoteFlexWrapper = ({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) => {
  return (
    <div
      id={id}
      className={cn('flex justify-between items-center gap-1 mb-2 sm:flex-wrap', className)}
    >
      {children}
    </div>
  );
};

const PickUpTime = ({ pickUpOpenTime, pickUpCloseTime }) => {
  return (
    <QuoteFlexWrapper>
      <TextRegular textContent="Pickup time" variant={'gray'} size={'small'} />
      <div className="flex items-center gap-1">
        <TextRegular textContent={pickUpOpenTime} size={'small'} />-
        <TextRegular textContent={pickUpCloseTime} size={'small'} />
      </div>
    </QuoteFlexWrapper>
  );
};
