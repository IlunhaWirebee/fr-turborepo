import { Paragraph } from '@/components/Typography/Paragraph';
import { format } from 'date-fns';
import { Marker } from '@/components/Shared/Icons';
import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';
import { ShipmentMap } from '../ShipmentMap';
import { removeGTMFromTaiDateIfItExist } from '@/lib/helpers';

export const ShipmentLocations = ({ stops, isGoogleMapLoaded, shipmentId }) => {
  const origin = stops.find((stop) => stop.stopType === FIRST_PICKUP);
  const destination = stops.find((stop) => stop.stopType === LAST_DROP);

  return (
    <div className="grid gap-4">
      <ShipmentMap stops={stops} isGoogleMapLoaded={isGoogleMapLoaded} shipmentId={shipmentId} />
      <div className="grid gap-4 grid-cols-2">
        <div>
          <div className="flex gap-2 items-center mb-2">
            <div className="grid place-content-center w-8 h-8 bg-golden-100 rounded-[8px]">
              <Marker className="w-4 h-4 text-warning-350" />
            </div>
            <Paragraph className="text-sm text-gray-900 font-medium">Pickup</Paragraph>
          </div>
          <Paragraph className="text-sm text-gray-900">
            {origin?.companyName ? `${origin?.companyName} - ` : ''}
            {origin?.zipCode}
          </Paragraph>
          <Paragraph className="text-sm text-gray-900">
            {format(
              new Date(removeGTMFromTaiDateIfItExist(origin?.estimatedReadyDateTime)),
              'MMM d, yyyy, h:mm a',
            )}{' '}
            -{' '}
            {origin.estimatedCloseDateTime
              ? format(
                  new Date(removeGTMFromTaiDateIfItExist(origin?.estimatedCloseDateTime)),
                  'MMM d, yyyy, h:mm a',
                )
              : 'N/A'}
          </Paragraph>
          <Paragraph className="text-sm text-gray-500">
            {origin?.city}
            {origin?.streetAddress ? `, ${origin?.streetAddress}` : ''}{' '}
            {origin?.streetAddressTwo ? `, ${origin?.streetAddressTwo}` : ''}
          </Paragraph>
        </div>
        {stops.length > 2 &&
          stops.slice(1, -1).map((stop, index) => (
            <div>
              <div className="flex gap-2 items-center mb-2">
                <div className="grid place-content-center w-8 h-8 bg-golden-100 rounded-[8px]">
                  <Marker className="w-4 h-4 text-warning-350" />
                </div>
                <Paragraph className="text-sm text-gray-900 font-medium">Drop-off</Paragraph>
              </div>
              <Paragraph className="text-sm text-gray-900">
                {stop?.companyName ? `${stop?.companyName} - ` : ''}
                {stop?.zipCode}
              </Paragraph>
              <Paragraph className="text-sm text-gray-900">
                {stop.estimatedReadyDateTime
                  ? format(
                      new Date(removeGTMFromTaiDateIfItExist(stop?.estimatedReadyDateTime)),
                      'MMM d, yyyy, h:mm a',
                    )
                  : 'N/A'}{' '}
                -{' '}
                {stop.estimatedCloseDateTime
                  ? format(
                      new Date(removeGTMFromTaiDateIfItExist(stop?.estimatedCloseDateTime)),
                      'MMM d, yyyy, h:mm a',
                    )
                  : 'N/A'}
              </Paragraph>
              <Paragraph className="text-sm text-gray-500">
                {stop?.city}
                {stop?.streetAddress ? `, ${stop?.streetAddress}` : ''}{' '}
                {stop?.streetAddressTwo ? `, ${stop?.streetAddressTwo}` : ''}
              </Paragraph>
            </div>
          ))}
        <div>
          <div className="flex gap-2 items-center mb-2">
            <div className="grid place-content-center w-8 h-8 bg-golden-100 rounded-[8px]">
              <Marker className="w-4 h-4 text-warning-350" />
            </div>
            <Paragraph className="text-sm text-gray-900 font-medium">
              {' '}
              {stops.length > 2 ? 'Last Drop' : 'Drop-off'}
            </Paragraph>
          </div>
          <Paragraph className="text-sm text-gray-900">
            {destination?.companyName ? `${destination?.companyName} - ` : ''}
            {destination?.zipCode}
          </Paragraph>
          <Paragraph className="text-sm text-gray-900">
            {destination?.estimatedReadyDateTime
              ? format(
                  new Date(removeGTMFromTaiDateIfItExist(destination?.estimatedReadyDateTime)),
                  'MMM d, yyyy, h:mm a',
                )
              : 'N/A'}{' '}
            -{' '}
            {destination?.estimatedCloseDateTime
              ? format(
                  new Date(removeGTMFromTaiDateIfItExist(destination?.estimatedCloseDateTime)),
                  'MMM d, yyyy, h:mm a',
                )
              : 'N/A'}
          </Paragraph>
          <Paragraph className="text-sm text-gray-500">
            {destination?.city}
            {destination?.streetAddress ? `, ${destination?.streetAddress}` : ''}{' '}
            {destination?.streetAddressTwo ? `, ${destination?.streetAddressTwo}` : ''}
          </Paragraph>
        </div>
      </div>
    </div>
  );
};
