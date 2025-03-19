import { useAddressBookAutofill, useAddressBookSearch } from '@/hooks/useAddressBook';
import { useDebounce } from '@/hooks/useDebounce';
import { Fragment, useState } from 'react';
import { SearchBox } from '../Shared/SearchBox';

export const AddressBookAutocomplete = ({
  setFieldValue,
  name,
  label,
  initialState = 'initial',
  setSelectedAddress,
  selectedZipCode,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialState || '');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const { isLoading, addressBookList } = useAddressBookSearch({ companyName: debouncedSearch });
  const [open, setOpen] = useState(false);

  const { autoComplete } = useAddressBookAutofill(selectedZipCode);

  return (
    <SearchBox
      name={name}
      label={label}
      onChange={(e) => {
        setSearchTerm(e);
        setFieldValue(name, e);
      }}
      onClick={(e) => {
        if (!!e.target.value === true) {
          return;
        }
        setSearchTerm('initial');
        setOpen(true);
      }}
      autoComplete={autoComplete}
      setOpen={setOpen}
      onClear={() => {
        setOpen(false);
        setSearchTerm('');
      }}
      open={open}
      placeholder="Select"
      hideSearchIcon
      getInputEvent={(e) => {
        if (e.keyCode !== 13) {
          return;
        }
        if (!addressBookList?.length) {
          return;
        }
        const firstItem = addressBookList.sort((a, b) => {
          if (a.zipCode === selectedZipCode) {
            return -1;
          }
          return 1;
        })[0];
        if (firstItem.zipCode !== selectedZipCode) {
          return;
        }
        setOpen(false);
        setSearchTerm(firstItem.companyName);
        setSelectedAddress(firstItem);
        e.target.blur();
      }}
    >
      <SearchBox.Results isLoading={isLoading} setOpen={setOpen}>
        <Fragment>
          {addressBookList?.length && addressBookList.length > 0
            ? [...addressBookList]
                .sort((a, b) => {
                  if (a.zipCode === selectedZipCode) {
                    return -1;
                  }
                  return 1;
                })
                .map((item, index) => {
                  const isEnabled = selectedZipCode?.toString() === item.zipCode.toString();
                  return (
                    <>
                      {isEnabled && (
                        <SearchBox.ResultItem
                          checked={false}
                          className="result-button"
                          onMouseDown={() => {
                            setOpen(false);
                            setSearchTerm(item.companyName);
                            setSelectedAddress(item);
                          }}
                          key={index}
                        >
                          <SearchBox.ResultItemText>
                            <div className="text-gray-500 text-sm leading-6">
                              <div className="flex gap-2">{item.companyName}</div>
                              <div className="flex gap-2">
                                {item.firstName} {item.lastName}
                              </div>
                              <div className="flex flex-between gap-2 max-w-xs">
                                <div>{item.city}</div>
                                <div>{item.state}</div>
                                <div>{item.zipCode}</div>
                              </div>
                            </div>
                          </SearchBox.ResultItemText>
                        </SearchBox.ResultItem>
                      )}
                    </>
                  );
                })
            : ''}
        </Fragment>
      </SearchBox.Results>
    </SearchBox>
  );
};
