import { ItemCatalogForm } from '@/@types/TAI';
import { useDebounce } from '@/hooks/useDebounce';
import { useItemCatalogSearch } from '@/hooks/useItemCatalog';
import { getPalletPackaging } from '@/lib/helpers';
import { Fragment, useState } from 'react';
import { SearchBox } from '../Shared/SearchBox';

export const LineItemsAutocomplete = ({
  setFieldValue,
  name,
  label,
  initialState = 'initial',
  index,
  formName,
  units,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialState || '');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const { isLoading, itemCatalogList } = useItemCatalogSearch({ description: debouncedSearch });
  const [open, setOpen] = useState(false);

  const setLineItemValues = (item: ItemCatalogForm) => {
    const packaging =
      item.packaging === '120'
        ? getPalletPackaging(item.length, item.width, units)?.value
        : item.packaging;

    setFieldValue(`${formName}.${index}.packaging`, packaging);
    setFieldValue(`${formName}.${index}.itemDescription`, item.itemDescription);
    setFieldValue(`${formName}.${index}.nmfc`, item.nmfc);
    setFieldValue(`${formName}.${index}.weight`, item.weight);
    setFieldValue(`${formName}.${index}.quantity`, item.quantity);
    setFieldValue(`${formName}.${index}.length`, item.length);
    setFieldValue(`${formName}.${index}.width`, item.width);
    setFieldValue(`${formName}.${index}.height`, item.height);
    setFieldValue(`${formName}.${index}.freightClass`, item.freightClass);
    setFieldValue(`${formName}.${index}.hazardousMaterials`, item.hazardousMaterials);
    setFieldValue(`${formName}.${index}.UNNumber`, item.UNNumber);
    setFieldValue(
      `${formName}.${index}.packingGroup`,
      item.packingGroup ? item.packingGroup : undefined,
    );
    setFieldValue(`${formName}.${index}.stackable`, item.stackable);
    setFieldValue(`${formName}.${index}.saveToCatalog`, false);
  };

  return (
    <SearchBox
      name={`${formName}.${index}.itemDescription`}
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
      setOpen={setOpen}
      onClear={() => {
        setOpen(false);
        setSearchTerm('');
      }}
      autoComplete="off"
      open={open}
      placeholder="Select"
      hideSearchIcon
      getInputEvent={(e) => {
        if (e.keyCode !== 13) {
          return;
        }
        if (!itemCatalogList?.length) {
          return;
        }
        const firstItem = itemCatalogList[0];
        setOpen(false);
        setSearchTerm(firstItem.itemDescription);
        setLineItemValues(firstItem);
        e.target.blur();
      }}
    >
      <SearchBox.Results
        isLoading={isLoading}
        setOpen={setOpen}
        searchResultsClassName="overflow-x-auto"
      >
        <Fragment>
          {itemCatalogList?.length && itemCatalogList.length > 0
            ? itemCatalogList.map((item) => {
                return (
                  <SearchBox.ResultItem
                    checked={false}
                    className="result-button"
                    onMouseDown={() => {
                      setOpen(false);
                      setSearchTerm(item.itemDescription);
                      setLineItemValues(item);
                    }}
                    key={item.id}
                  >
                    <SearchBox.ResultItemText>
                      <div className="text-gray-500 text-sm leading-6">
                        <div className="flex gap-2">{item.itemDescription}</div>
                        <div className="flex gap-2">
                          Freight Class: {item.freightClass || 'No Class'}
                        </div>
                        <div className="flex flex-between gap-2 max-w-xs">
                          <div>L: {item.length}</div>
                          <div>W: {item.width}</div>
                          <div>H: {item.height}</div>
                        </div>
                      </div>
                    </SearchBox.ResultItemText>
                  </SearchBox.ResultItem>
                );
              })
            : ''}
        </Fragment>
      </SearchBox.Results>
    </SearchBox>
  );
};
