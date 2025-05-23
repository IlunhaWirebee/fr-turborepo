import { FormikValues, useFormikContext } from 'formik';
import { Fragment, useEffect, useState } from 'react';
import { buildQueryParams } from '@/lib/utils';
import { PlacesSearchBox } from '@/components/Shared/PlacesSearchBox';
import { useDebounce } from '@/hooks/useDebounce';

interface PlacesAutocompleteProps {
  setSelected: (values) => void;
  label: string;
  name: string;
  initialValue?: string;
  onClear?: () => void;
  useCustomValidation?: boolean;
  className?: string;
  inputErrorClassName?: string;
  labelClassName?: string;
  inputClassName?: string;
  clearIconClassName?: string;
  placeholder?: string;
  disabled?: boolean;
  isInputValueLoading?: boolean;
  withoutGoogleApi?: boolean;
}
async function getLatLngByZipCode(zipCode): Promise<any> {
  const geocoder = new google.maps.Geocoder();
  const address = zipCode;

  const { results } = await geocoder.geocode({
    address: 'zipcode ' + address,
    componentRestrictions: {
      country: 'US',
    },
  });
  return { lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() };
}

export const PlacesAutocomplete = ({
  setSelected,
  label,
  name,
  initialValue,
  onClear,
  className,
  inputErrorClassName,
  labelClassName,
  inputClassName,
  clearIconClassName,
  placeholder = 'Zip/Postal Code or city',
  disabled,
  withoutGoogleApi,
}: PlacesAutocompleteProps) => {
  const { setFieldValue, values } = useFormikContext<FormikValues>();

  const [predictions, setPredictions] = useState<any>();
  const [hiddenPredictions, setHiddenPredictions] = useState<any>();

  const [open, setOpen] = useState(false);
  const [zip, setZip] = useState<string>('');
  const [isBlurBlocked, setIsBlurBlocked] = useState(false);
  const debouncedSearch = useDebounce(values[name], 250);

  const [isLoading, setLoading] = useState(false);

  function getPredictionZipName(predictionObj: any): string {
    return `${predictionObj.address.city}, ${predictionObj.address.stateCode}, ${predictionObj.address.postalCode}`;
  }

  async function selectPrediction(predictionItem) {
    setPredictions([]);

    setOpen(false);
    const zipString = getPredictionZipName(predictionItem);

    setFieldValue(name, zipString);
    setZip(zipString);

    setSelected({ zipString, zipCode: predictionItem.address.postalCode });

    const selected = {
      zipString,
      zipCode: predictionItem.address.postalCode,
      state: predictionItem.address.stateCode,
      country: predictionItem.address.countryCode,
      city: predictionItem.address.city,
    };

    if (!withoutGoogleApi) {
      const { lat, lng } = await getLatLngByZipCode(predictionItem.address.postalCode);
      setFieldValue(`${name}Positions`, { lat, lng });

      setSelected({ ...selected, lat, lng });
      return;
    }

    setSelected({
      zipString,
      zipCode: predictionItem.address.postalCode,
      state: predictionItem.address.stateCode,
      country: predictionItem.address.countryCode,
      city: predictionItem.address.city,
    });
  }

  function clearSearchField() {
    setFieldValue(name, '');
    onClear?.();
    setOpen(false);
    setPredictions([]);
  }

  useEffect(() => {
    if (!debouncedSearch) {
      setLoading(false);
      return;
    }
    setLoading(true);

    try {
      fetch(
        `https://autocomplete.search.hereapi.com/v1/autocomplete?${buildQueryParams({
          q: values[name],
          apiKey: process.env.NEXT_PUBLIC_HERE_API_KEY,
          in: 'countryCode:USA',
          types: 'city,postalCode',
          limit: 20,
        })}`,
      ).then(async (res) => {
        const data = await res.json();
        const predictionsData = data.items
          .filter(
            (predictionItem) =>
              predictionItem.address?.postalCode &&
              predictionItem.address?.city &&
              predictionItem.address.postalCode.length >= 5,
          )
          .slice(0, 5);
        setPredictions(predictionsData);
        setHiddenPredictions(predictionsData);
        setLoading(false);
      });
    } catch (error) {
      setPredictions([]);
      setLoading(false);
    }
  }, [debouncedSearch, setLoading, setPredictions, setHiddenPredictions]);

  useEffect(() => {
    if (!initialValue) {
      return;
    }
    setZip(initialValue);
    setOpen(false);
  }, []);

  return (
    <>
      <div>
        <PlacesSearchBox
          label={label}
          onChange={(e) => {
            setOpen(true);
            setFieldValue(name, e);
            if (!e) {
              clearSearchField();
            }
          }}
          disabled={disabled}
          className={className}
          inputErrorClassName={inputErrorClassName}
          labelClassName={labelClassName}
          inputClassName={inputClassName}
          clearIconClassName={clearIconClassName}
          onMouseDown={(e) => {
            if (!e.target.value) {
              return;
            }
            if (e.target.value === values[name]) {
              setPredictions(hiddenPredictions);
              setOpen(true);
              return;
            }
            setFieldValue(name, e.target.value);
            setOpen(true);
          }}
          getInputEvent={(e) => {
            if (e.target.matches(':autofill')) {
              setOpen(false);
              setTimeout(() => {
                fetch(
                  `https://autocomplete.search.hereapi.com/v1/autocomplete?${buildQueryParams({
                    q: values[name],
                    apiKey: process.env.NEXT_PUBLIC_HERE_API_KEY,
                    in: 'countryCode:USA',
                    types: 'city,postalCode',
                    limit: 20,
                  })}`,
                ).then(async (res) => {
                  const data = await res.json();
                  const predictionsData = data.items
                    .filter(
                      (predictionItem) =>
                        predictionItem.address?.postalCode &&
                        predictionItem.address?.city &&
                        predictionItem.address.postalCode.length >= 5,
                    )
                    .slice(0, 5);
                  if (!predictionsData?.length) {
                    return;
                  }
                  selectPrediction(predictionsData[0]);
                });
              }, 0);
            }

            if (e.keyCode === 8) {
              setOpen(true);
            }

            if (e.keyCode !== 13) {
              return;
            }

            if (!predictions || predictions.length === 0) {
              clearSearchField();
              setOpen(false);
              return;
            }
            e.target.blur();
            setOpen(false);
          }}
          onBlur={async (e) => {
            if (isBlurBlocked) {
              setIsBlurBlocked(false);
              return;
            }

            if (e?.relatedTarget && e.relatedTarget?.classList.contains('result-button')) {
              return;
            }

            if (!hiddenPredictions) {
              clearSearchField();
              setOpen(false);

              return;
            }

            if (values[name] && hiddenPredictions.length > 0 && hiddenPredictions[0]?.address) {
              const hiddenPredictionsFirstItemAddress = hiddenPredictions[0]?.address;

              const firstItemText = `${hiddenPredictionsFirstItemAddress.city}, ${hiddenPredictionsFirstItemAddress.stateCode}, ${hiddenPredictionsFirstItemAddress.postalCode}`;

              if (firstItemText.trim() === values[name].trim()) {
                selectPrediction(hiddenPredictions[0]);
                return;
              }

              if (!firstItemText.toLowerCase().includes(values[name].trim().toLowerCase())) {
                clearSearchField();
                setOpen(false);
                return;
              }

              selectPrediction(hiddenPredictions[0]);
              return;
            }

            clearSearchField();
            setOpen(false);
          }}
          setOpen={setOpen}
          onClear={() => {
            onClear?.();
          }}
          open={open}
          name={name}
          searchValue={zip}
          placeholder={placeholder}
        >
          <PlacesSearchBox.Results isLoading={isLoading} setOpen={setOpen} name={name}>
            <Fragment>
              {predictions?.length > 0 &&
                predictions.map((item) => {
                  return (
                    <PlacesSearchBox.ResultItem
                      checked={false}
                      key={item.id}
                      className="result-button"
                      onMouseDown={async () => {
                        setIsBlurBlocked(true);
                        selectPrediction(item);
                      }}
                    >
                      <PlacesSearchBox.ResultItemText>
                        <div className="text-sm">
                          {item.address.city}, {item.address.stateCode}, {item.address.postalCode}
                        </div>
                      </PlacesSearchBox.ResultItemText>
                    </PlacesSearchBox.ResultItem>
                  );
                })}
            </Fragment>
          </PlacesSearchBox.Results>
        </PlacesSearchBox>
      </div>
    </>
  );
};
