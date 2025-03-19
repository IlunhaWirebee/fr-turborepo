import { SelectItem } from '@/@types/QuoteForm';
import {
  inLbFormWeightUnitsValue,
  packagingListForCmKg,
  packagingListForInLb,
} from '@/components/LineItems/Constants';
import { dimensionsKeys } from '@/constants/freightClass';
import { findLabelByValue } from '@/lib/helpers';
import { useFormikContext } from 'formik';
import { useEffect, useState } from 'react';

export const usePackagingChange = (lineItems: Array<any>, formName: string, index: number) => {
  const { values, setFieldValue } = useFormikContext();
  const { units } = values as any;

  const [selectedPackagingName, setSelectedPackagingName] = useState<string>('pallet');
  const [packagingItems, setPackagingItems] = useState<SelectItem[]>(packagingListForInLb);

  const setPackagingName = (value: string) => {
    const selectedLabel = findLabelByValue(value, packagingItems);
    const selectedPackagingName = selectedLabel.toLowerCase().includes('pallet')
      ? 'pallet'
      : selectedLabel.toLowerCase();

    if (!selectedPackagingName) {
      setSelectedPackagingName('pallet');
      return;
    }

    setSelectedPackagingName(selectedPackagingName);
  };

  const onPackagingChange = (name: string, value: string): void => {
    if (!units) {
      return;
    }
    setFieldValue(name, value);

    const setDimensions = (length: number, width: number) => {
      setFieldValue(`${formName}.${index}.length`, length);
      setFieldValue(`${formName}.${index}.width`, width);
      return;
    };

    if (!dimensionsKeys.hasOwnProperty(value)) {
      setPackagingName(value);
      return;
    }
    setDimensions(dimensionsKeys[value][units].length, dimensionsKeys[value][units].width);

    setPackagingName(value);
  };

  useEffect(() => {
    const packagingValue = lineItems[index].packaging;
    if (!packagingValue) {
      return;
    }
    setPackagingName(packagingValue);
  }, []);

  useEffect(() => {
    if (units === inLbFormWeightUnitsValue) {
      setPackagingItems(packagingListForInLb);
      onPackagingChange(`${formName}.${index}.packaging`, lineItems[index].packaging);
      return;
    }
    setPackagingItems(packagingListForCmKg);
    onPackagingChange(`${formName}.${index}.packaging`, lineItems[index].packaging);
  }, [units]);

  return {
    onPackagingChange,
    selectedPackagingName,
    packagingItems,
  };
};

export let getPackagingNames = (
  lineItems,
  index,
): { selectedPackagingNameInPlural: string; selectedPackagingNameInSingular: string } => {
  const selectedLabel = findLabelByValue(lineItems[index].packaging, packagingListForInLb);
  let selectedPackagingName = selectedLabel.toLowerCase().includes('pallet')
    ? 'pallet'
    : selectedLabel.toLowerCase();

  if (!selectedPackagingName) {
    return { selectedPackagingNameInPlural: 'pallets', selectedPackagingNameInSingular: 'pallet' };
  }

  const selectedPackagingNameInSingular = selectedPackagingName.endsWith('s')
    ? selectedPackagingName.slice(0, -1)
    : selectedPackagingName;
  const selectedPackagingNameInPlural =
    selectedPackagingName && selectedPackagingName.endsWith('s')
      ? selectedPackagingName
      : `${selectedPackagingName}s`;

  if (selectedPackagingName === 'box') {
    return { selectedPackagingNameInPlural: 'boxes', selectedPackagingNameInSingular };
  }

  return { selectedPackagingNameInPlural, selectedPackagingNameInSingular };
};

export const usePackagingChangeForSingleForm = (units: string, packaging: string) => {
  const { setFieldValue, setFieldTouched } = useFormikContext<any>();
  const [selectedPackagingName, setSelectedPackagingName] = useState<string>('pallet');
  const [packagingItems, setPackagingItems] = useState<SelectItem[]>(packagingListForInLb);

  const setPackagingName = (value: string) => {
    const selectedLabel = findLabelByValue(value, packagingItems);
    const selectedPackagingName = selectedLabel.toLowerCase().includes('pallet')
      ? 'pallet'
      : selectedLabel.toLowerCase();

    if (!selectedPackagingName) {
      setSelectedPackagingName('pallet');
      return;
    }

    setSelectedPackagingName(selectedPackagingName);
  };

  const onPackagingChange = (name: string, value: string) => {
    if (!value) {
      return;
    }
    setFieldValue(name, value);

    const setDimensions = async (length: number, width: number) => {
      setFieldValue(`length`, length);
      setFieldValue(`width`, width);

      setTimeout(() => setFieldTouched(name, false));
      setTimeout(() => setFieldTouched(`length`, false));
      setTimeout(() => setFieldTouched(`width`, false));

      return;
    };

    if (!dimensionsKeys.hasOwnProperty(value)) {
      setPackagingName(value);
      return;
    }

    setDimensions(dimensionsKeys[value][units].length, dimensionsKeys[value][units].width);

    setPackagingName(value);
  };

  useEffect(() => {
    if (!packaging) {
      return;
    }
    setPackagingName(packaging);
  }, []);

  useEffect(() => {
    if (units === inLbFormWeightUnitsValue) {
      setPackagingItems(packagingListForInLb);
      onPackagingChange(`packaging`, packaging);
      return;
    }
    setPackagingItems(packagingListForCmKg);
    onPackagingChange(`packaging`, packaging);
  }, [units]);

  return {
    onPackagingChange,
    selectedPackagingName,
    packagingItems,
  };
};
export let getPackagingNamesForSingleForm = (
  packagingValue,
): {
  selectedPackagingNameInPlural: string;
  selectedPackagingNameInSingular: string;
} => {
  const selectedLabel = findLabelByValue(packagingValue, packagingListForInLb);
  let selectedPackagingName = selectedLabel.toLowerCase().includes('pallet')
    ? 'pallet'
    : selectedLabel.toLowerCase();

  if (!selectedPackagingName) {
    return { selectedPackagingNameInPlural: 'pallets', selectedPackagingNameInSingular: 'pallet' };
  }

  const selectedPackagingNameInSingular = selectedPackagingName.endsWith('s')
    ? selectedPackagingName.slice(0, -1)
    : selectedPackagingName;
  const selectedPackagingNameInPlural =
    selectedPackagingName && selectedPackagingName.endsWith('s')
      ? selectedPackagingName
      : `${selectedPackagingName}s`;

  if (selectedPackagingName === 'box') {
    return { selectedPackagingNameInPlural: 'boxes', selectedPackagingNameInSingular };
  }

  return { selectedPackagingNameInPlural, selectedPackagingNameInSingular };
};
