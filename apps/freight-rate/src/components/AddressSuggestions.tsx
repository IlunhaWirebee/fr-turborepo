import { SearchBox } from '@/components/Shared/SearchBox';
import { useDebounce } from '@/hooks/useDebounce';
import { useHandleClickOutside } from '@/hooks/useHandleClickOutside';
import { cn } from '@/lib/utils';
import { Fragment, useEffect, useState } from 'react';
import usePlacesAutocompleteService from 'react-google-autocomplete/lib/usePlacesAutocompleteService';

interface AddressSuggestionsProps {
  onChange: (values: {
    street: string;
    streetAddress2?: string;
    city: string;
    state: string;
    zipCode: string;
  }) => void;
  name: string;
  label: string;
  placeholder: string;
  wrapperClassName?: string;
  onInputFocus?: (e: any) => void;
}

export const AddressSuggestions = ({
  onChange,
  onInputFocus,
  name,
  label,
  placeholder,
  wrapperClassName,
}: AddressSuggestionsProps) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const node = useHandleClickOutside({
    setOpen,
  });
  const { isLoading, data } = useAddressSuggestions({
    searchTerm: debouncedSearch,
  });

  const fetchPlaceDetails = (
    placeId: string,
  ): Promise<google.maps.places.PlaceResult | null> | null => {
    if (!window.google || !window.google.maps) {
      console.error('Google Maps JavaScript API not loaded.');
      return null;
    }

    const dummyDiv = document.createElement('div');
    const service = new window.google.maps.places.PlacesService(dummyDiv);

    return new Promise((resolve, reject) => {
      service.getDetails(
        {
          placeId,
          fields: ['address_components'],
        },
        (placeDetails, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK) {
            resolve(placeDetails);
          } else {
            reject(new Error(`Failed to get details: ${status}`));
          }
        },
      );
    });
  };

  function preparePlaceDetails(placeDetails: google.maps.places.PlaceResult): {
    street: string;
    streetAddress2: string;
    city: string;
    state: string;
    zipCode: string;
  } {
    const streetNumber = placeDetails?.address_components?.find((item) =>
      item.types.includes('street_number'),
    )?.long_name;
    const streetName = placeDetails?.address_components?.find((item) =>
      item.types.includes('route'),
    )?.long_name;
    const streetAddress2 = placeDetails?.address_components?.find((item) =>
      item.types.includes('subpremise'),
    )?.long_name;
    const city =
      placeDetails?.address_components?.find((item) => item.types.includes('locality'))
        ?.long_name || '';
    const state =
      placeDetails?.address_components?.find((item) =>
        item.types.includes('administrative_area_level_1'),
      )?.short_name || '';
    const zipCode =
      placeDetails?.address_components?.find((item) => item.types.includes('postal_code'))
        ?.long_name || '';

    return {
      street: `${streetNumber || ''} ${streetName}`,
      streetAddress2,
      city,
      state,
      zipCode,
    };
  }
  return (
    <div className={cn('relative w-full mb-4', wrapperClassName)} ref={node}>
      <SearchBox
        onChange={setSearchTerm}
        setOpen={setOpen}
        open={open}
        placeholder={placeholder ?? 'Enter Address'}
        label={label ?? 'Address'}
        name={name ?? 'address'}
        inputClassName="mb-0"
        showInputArrowIcon={false}
        onInputFocus={onInputFocus}
        getInputEvent={(e) => {
          if (e.keyCode !== 13) {
            return;
          }
          e.target.blur();
          setOpen(false);
        }}
        hideSearchIcon={true}
      >
        <SearchBox.Results isLoading={isLoading} setOpen={setOpen} name={name ?? 'address'}>
          {data?.length ? (
            <Fragment>
              <SearchBox.ResultsList>
                {data.map((item: any) => (
                  <SearchBox.ResultItem
                    onClick={async () => {
                      const placeDetails = await fetchPlaceDetails(item.place_id);

                      if (!placeDetails) {
                        onChange({
                          street: item.structured_formatting.main_text,
                          streetAddress2: '',
                          city: '',
                          state: '',
                          zipCode: '',
                        });
                        setOpen(false);
                        return;
                      }
                      const { city, state, zipCode, street, streetAddress2 } =
                        preparePlaceDetails(placeDetails);

                      onChange({
                        street: street,
                        streetAddress2,
                        city,
                        state,
                        zipCode,
                      });

                      setOpen(false);
                    }}
                    key={item.place_id}
                  >
                    <SearchBox.ResultItemTitle>
                      {item.structured_formatting.main_text}
                    </SearchBox.ResultItemTitle>
                    <SearchBox.ResultItemText>
                      <div className="text-gray-500 text-sm leading-6">
                        <span>{item.structured_formatting.secondary_text}</span>
                      </div>
                    </SearchBox.ResultItemText>
                  </SearchBox.ResultItem>
                ))}
              </SearchBox.ResultsList>
            </Fragment>
          ) : (
            <></>
          )}
        </SearchBox.Results>
      </SearchBox>
    </div>
  );
};

export const useAddressSuggestions = ({ searchTerm }: { searchTerm: string }) => {
  const { placePredictions, getPlacePredictions, isPlacePredictionsLoading } =
    usePlacesAutocompleteService({
      apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
      options: {
        input: searchTerm,
        componentRestrictions: { country: 'us' },
        types: ['address'],
        language: 'en',
      },
    });

  useEffect(() => {
    // fetch place details for the first element in placePredictions array
    getPlacePredictions({ input: searchTerm });
  }, [searchTerm]);

  return {
    data: placePredictions,
    isLoading: isPlacePredictionsLoading,
  };
};
