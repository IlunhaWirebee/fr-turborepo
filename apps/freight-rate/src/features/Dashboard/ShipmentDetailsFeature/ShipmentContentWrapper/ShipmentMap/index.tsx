import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';
import { useGetLastHistoryLocation, useGetLocationData } from '@/hooks/useGetLocationData';
import { logErrorToMyService } from '@/lib/services/logsFrontProvider';
import { DirectionsRenderer, GoogleMap, InfoWindow, Marker } from '@react-google-maps/api';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
export const ShipmentMap = ({ stops, isGoogleMapLoaded, shipmentId }) => {
  const [directionsServiceResponse, setDirectionsServiceResponse] = useState(null);
  const [secondaryDirectionsServiceResponse, setSecondaryDirectionsServiceResponse] =
    useState<any>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 0, lng: 0 });
  const [selectedMarker, setSelectedMarker] = useState<any>(null);

  const { getTaiLocation } = useGetLocationData();

  const { isLastLocationLoading, locationData, locationHistory } =
    useGetLastHistoryLocation(shipmentId);

  const maxRetries = 2;

  const directionsCallback = (
    result,
    retryCount,
    origin,
    destination,
    waypoints,
    setDirectionResponse,
  ) => {
    if (result === null) {
      return;
    }
    if (result.status === 'OK') {
      setDirectionResponse(result);
      return;
    }

    if (result.status === 'UNKNOWN_ERROR' && retryCount < maxRetries) {
      setTimeout(() => {
        const directionsService = new window.google.maps.DirectionsService();
        directionsService.route(
          {
            origin: origin,
            destination: destination,
            waypoints,
            optimizeWaypoints: true,
            travelMode: google.maps.TravelMode.DRIVING,
          },
          (result) =>
            directionsCallback(
              result,
              retryCount + 1,
              origin,
              destination,
              waypoints,
              setDirectionResponse,
            ),
        );
      }, 500);
    } else {
      console.error('An error ocurred', result);
    }
  };

  useEffect(() => {
    if (!isGoogleMapLoaded || isLastLocationLoading) {
      return;
    }
    loadAllMapDirections(stops, locationData, locationHistory);
  }, [isGoogleMapLoaded, isLastLocationLoading]);

  async function loadAllMapDirections(stops, currentLocation, locationHistory) {
    const origin = stops.find((stop) => stop.stopType === FIRST_PICKUP);
    const destination = stops.find((stop) => stop.stopType === LAST_DROP);

    if (!origin.zipCode || !destination.zipCode) {
      logErrorToMyService(`Error in ShipmentMap`, {
        error: 'Origin or destination zip code is missing',
        shipmentId,
        stops,
      });
      return;
    }

    const [originLocation, destinationLocation] = await Promise.all([
      getTaiLocation(origin.zipCode),
      getTaiLocation(destination.zipCode),
    ]);

    const waypoints = stops
      .filter((stop) => {
        if (stop.stopType !== FIRST_PICKUP && stop.stopType !== LAST_DROP) {
          return true;
        }
        return false;
      })
      .map((stop) => {
        return {
          location: `${stop.city}, ${stop.state}, ${stop.zipCode}`,
          stopover: true,
        };
      });

    locationHistory?.length &&
      locationHistory.forEach((locItem) => {
        if ('latitude' in locItem && 'longitude' in locItem) {
          waypoints.push({
            location: `${locItem.latitude}, ${locItem.longitude}`,
            stopover: false,
          });
        }
      });

    const centerLat = (originLocation.latitude + destinationLocation.latitude) / 2;
    const centerLng = (originLocation.longitude + destinationLocation.longitude) / 2;

    const center = { lat: centerLat, lng: centerLng };
    setMapCenter(center);

    const directionsService = new window.google.maps.DirectionsService();

    const originDirectionsService = { lat: originLocation.latitude, lng: originLocation.longitude };
    const destinationDirectionsService = {
      lat: destinationLocation.latitude,
      lng: destinationLocation.longitude,
    };
    directionsService.route(
      {
        origin: originDirectionsService,
        destination: destinationDirectionsService,
        waypoints,
        optimizeWaypoints: true,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result) =>
        directionsCallback(
          result,
          0,
          originDirectionsService,
          destinationDirectionsService,
          waypoints,
          setDirectionsServiceResponse,
        ),
    );

    if (!currentLocation?.latitude && !currentLocation?.longitude) {
      return;
    }

    const directionsServiceForPolyline = new window.google.maps.DirectionsService();

    const waypointsForPolyline: any[] = [];

    locationHistory?.length &&
      locationHistory.forEach((locItem) => {
        if ('latitude' in locItem === false && 'longitude' in locItem === false) {
          return;
        }

        if (
          locItem.latitude === currentLocation.latitude &&
          locItem.longitude === currentLocation.longitude
        ) {
          return;
        }

        waypointsForPolyline.push({
          location: `${locItem.latitude}, ${locItem.longitude}`,
          stopover: false,
        });
      });

    directionsServiceForPolyline.route(
      {
        origin: originDirectionsService,
        destination: { lat: currentLocation.latitude, lng: currentLocation.longitude },
        waypoints: waypointsForPolyline,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result) =>
        directionsCallback(
          result,
          0,
          originDirectionsService,
          { lat: currentLocation.latitude, lng: currentLocation.longitude },
          [],
          setSecondaryDirectionsServiceResponse,
        ),
    );
  }

  return (
    <>
      {directionsServiceResponse !== null && isGoogleMapLoaded && mapCenter.lat !== 0 ? (
        <GoogleMap
          zoom={10}
          mapContainerClassName="w-full h-[136px] rounded-lg overflow-hidden my-4.shipment-map shipment-map"
          mapContainerStyle={{
            WebkitBackfaceVisibility: 'hidden',
            WebkitTransform: 'translate3d(0, 0, 0)',
          }}
          options={{
            disableDefaultUI: false,
            zoomControl: true,
            zoomControlOptions: {
              position: google.maps.ControlPosition.RIGHT_TOP,
            },
            fullscreenControl: true,
          }}
          center={mapCenter}
        >
          <DirectionsRenderer
            directions={directionsServiceResponse}
            options={{
              polylineOptions: {
                strokeColor: 'blue',
              },
            }}
          />

          {locationData && locationData.latitude && locationData.longitude && (
            <>
              <Marker
                position={new google.maps.LatLng(locationData.latitude, locationData.longitude)}
                options={{
                  icon: {
                    url: `${process.env.NEXT_PUBLIC_API_ENDPOINT_URL}/assets/images/truck.svg`,
                    scaledSize: new google.maps.Size(25, 25),
                    origin: new google.maps.Point(0, 0),
                  },
                  zIndex: 100,
                }}
                onClick={() => {
                  setSelectedMarker({ ...locationData });
                }}
              />
              {selectedMarker && (
                <InfoWindow
                  onCloseClick={() => {
                    setSelectedMarker(null);
                  }}
                  options={{ pixelOffset: new google.maps.Size(0, -24) }}
                  position={{
                    lat: selectedMarker.latitude,
                    lng: selectedMarker.longitude,
                  }}
                >
                  <div className="max-w-[200px]">
                    <p className="mb-1">{selectedMarker.lastLocation}</p>

                    <p>
                      {format(new Date(selectedMarker.lastLocationUpdate), 'MMM d, yyyy, h:mm a')}
                    </p>
                  </div>
                </InfoWindow>
              )}
              {secondaryDirectionsServiceResponse && (
                <DirectionsRenderer
                  directions={secondaryDirectionsServiceResponse}
                  options={{
                    polylineOptions: {
                      strokeColor: '#98A2B3',
                      strokeWeight: 5,
                      zIndex: 10,
                    },
                    suppressMarkers: true,
                  }}
                />
              )}
            </>
          )}
        </GoogleMap>
      ) : (
        <div className="w-full h-[136px] rounded-lg animate-pulse bg-gray-200"></div>
      )}
    </>
  );
};
