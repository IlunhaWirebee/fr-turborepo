import { useEffect, useState } from 'react';
import { PlacesAutocomplete } from '@/components/PlacesAutocomplete';
import { GoogleMap, Marker } from '@react-google-maps/api';

export const LocationMap = ({ name, label, onChange, initialValues }) => {
  const [selected, setSelected] = useState<{ lat: number; lng: number } | null>(
    initialValues
      ? {
          lat: initialValues.lat,
          lng: initialValues.lng,
        }
      : null,
  );

  useEffect(() => {
    initialValues &&
      onChange(`${name}Positions`, { lat: initialValues.lat, lng: initialValues.lng });
  }, []);

  const defaultMapOptions = {
    fullscreenControl: false,
    disableDefaultUI: true,
    mapTypeControl: false,
  };
  return (
    <>
      <div className="block">
        <div>
          <PlacesAutocomplete
            setSelected={(data: any) => {
              const { zipString, zipCode, lat, lng, city, state } = data;
              if (lat && lng) {
                setSelected({ lat: parseFloat(lat), lng: parseFloat(lng) });
              }
              onChange(name, zipString);
              onChange(`${name}Zip`, zipCode);
              onChange(`${name}City`, city);
              onChange(`${name}State`, state);
            }}
            onClear={() => setSelected(null)}
            label={label}
            name={name}
            initialValue={initialValues && initialValues.inputValue}
          />
        </div>
        {selected && (
          <GoogleMap
            zoom={7}
            center={selected}
            mapContainerClassName="w-full h-[140px] rounded-lg mt-5 overflow-hidden"
            options={defaultMapOptions}
            mapContainerStyle={{
              WebkitBackfaceVisibility: 'hidden',
              WebkitTransform: 'translate3d(0, 0, 0)',
            }}
          >
            {selected && <Marker position={selected} />}
          </GoogleMap>
        )}
      </div>
    </>
  );
};
