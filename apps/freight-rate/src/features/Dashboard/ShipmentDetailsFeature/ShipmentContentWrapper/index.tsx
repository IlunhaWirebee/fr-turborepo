import { ShipmentDetails as ShipmentDetailsType } from '@/@types/Shipments';
import {
  ShipmentsPaymentStatus,
  ShipmentsStatus,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { ShipmentType } from '@/components/Shared/ShipmentType';
import { Paragraph } from '@/components/Typography/Paragraph';
import { format } from 'date-fns';
import { ShipmentLineItems } from './ShipmentLineItems';
import { ShipmentLocations } from './ShipmentLocations';
import { useLoadScript } from '@react-google-maps/api';
import { ShipmentContentSkeleton } from './ShipmentContentSkeleton';
import { useRecoilValue } from 'recoil';
import { userState } from '@/states/user';
import { getTaiUrl, removeGTMFromTaiDateIfItExist } from '@/lib/helpers';
import { LAST_DROP } from '@/constants/dashboard';
import TaiLogo from '../../../../../public/assets/images/tai-logo.png';
import Image from 'next/image';

export const ShipmentContentWrapper = ({
  isLoading,
  shipmentDetails,
  isPaymentDetailsLoading,
  paymentStatus,
}) => {
  TaiLogo;
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: ['places'],
    language: 'en',
  });
  return (
    <>
      {isLoading && <ShipmentContentSkeleton />}
      {!isLoading && shipmentDetails && (
        <ShipmentContent
          shipmentDetails={shipmentDetails}
          isGoogleMapLoaded={isLoaded}
          isPaymentDetailsLoading={isPaymentDetailsLoading}
          paymentStatus={paymentStatus}
        />
      )}
    </>
  );
};
const ShipmentContent = ({
  shipmentDetails,
  isGoogleMapLoaded,
  isPaymentDetailsLoading,
  paymentStatus,
}: {
  shipmentDetails: ShipmentDetailsType;
  isGoogleMapLoaded: boolean;
  isPaymentDetailsLoading: boolean;
  paymentStatus: string;
}) => {
  const { user } = useRecoilValue(userState);
  const taiUrl = getTaiUrl();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between gap-4 flex-col sm:flex-row">
        <div className="flex flex-col gap-1 w-full">
          <div className="flex gap-2 ">
            <Paragraph className="text-gray-900 font-semibold">Shipment ID</Paragraph>
            <ShipmentsStatus status={shipmentDetails.status} />
            <ShipmentType shipmentType={shipmentDetails.shipmentType} className="w-auto" />
          </div>
          <div className="flex gap-2 items-center">
            <Paragraph className="text-sm">{shipmentDetails.shipmentId}</Paragraph>
            {user?.isGodUser && (
              <a
                className="underline underline-offset-2 "
                href={`${taiUrl}/back-office/shipment/shipment-details/${shipmentDetails.shipmentId}/domesticSearch`}
                target="_blank"
              >
                <Image src={TaiLogo} alt="Tai logo" width={16} height={16} />
              </a>
            )}
          </div>

          <div className="flex gap-1">
            <Paragraph className="text-sm text-gray-500">Payment status:</Paragraph>
            {isPaymentDetailsLoading && (
              <div className="w-[100px] h-5 bg-gray-200 animate-pulse rounded-2xl"></div>
            )}
            {!isPaymentDetailsLoading && <ShipmentsPaymentStatus status={paymentStatus} />}
          </div>
          <DeliveryDate stops={shipmentDetails.shipmentStops} />
          <div className="flex gap-1">
            <Paragraph className="text-sm text-gray-500">Total miles:</Paragraph>
            <Paragraph className="text-sm text-gray-900">{shipmentDetails.mileage} mi</Paragraph>
          </div>
        </div>
        <div>
          <CarrierLogo
            quoteRateData={{
              carrierSCAC: shipmentDetails.carrierSCAC,
              carrierName: shipmentDetails.carrierName,
            }}
            className="lg:w-auto lg:h-auto mb-0 w-full max-w-[150px] max-h-16 min-w-10 min-h-12"
          />
        </div>
      </div>
      <ShipmentLocations
        stops={shipmentDetails.shipmentStops}
        isGoogleMapLoaded={isGoogleMapLoaded}
        shipmentId={shipmentDetails.shipmentId}
      />
      <ShipmentLineItems
        shipmentType={shipmentDetails.shipmentType}
        lineItems={shipmentDetails.itemCatalog}
        stackable={shipmentDetails?.stackable}
        dimensionUnits={shipmentDetails.dimensionUnits}
        weightUnits={shipmentDetails.weightUnits}
      />
    </div>
  );
};

const DeliveryDate = ({ stops }) => {
  const destination = stops.find((stop) => stop.stopType === LAST_DROP);

  return (
    <div className="flex gap-1">
      <Paragraph className="text-sm text-gray-500 min-w-24">Delivery date:</Paragraph>
      <Paragraph className="text-sm text-gray-900">
        {destination?.estimatedReadyDateTime
          ? format(
              new Date(removeGTMFromTaiDateIfItExist(destination?.estimatedReadyDateTime)),
              'MMM d, yyyy, h:mm a',
            )
          : 'N/A'}{' '}
        -{' '}
        {destination.estimatedCloseDateTime
          ? format(
              new Date(removeGTMFromTaiDateIfItExist(destination?.estimatedCloseDateTime)),
              'MMM d, yyyy, h:mm a',
            )
          : 'N/A'}
      </Paragraph>
    </div>
  );
};
