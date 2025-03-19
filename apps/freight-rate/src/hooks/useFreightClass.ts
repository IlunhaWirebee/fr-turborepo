import { Dimensions } from '@/@types/QuoteForm';
import { useEffect, useState } from 'react';
import { useEstimateFreightClass } from '@/hooks/useEstimateFreightClass';
import { inLbFormWeightUnitsValue } from '@/components/LineItems/Constants';
import { dimensionsKeys } from '@/constants/freightClass';

const { tmsCalculatorService } = useEstimateFreightClass();

export const useFreightClass = (units, lineItems) => {
  const [freightClass, setFreightClass] = useState<string>('');

  const dimensionsValues: Dimensions = {
    length: lineItems.length,
    width: lineItems.width,
    height: lineItems.height,
    weight: lineItems.weight,
    quantity: lineItems.quantity,
  };

  useEffect(() => {
    const allValuesValid = checkDimensionsValues();

    if (!allValuesValid) {
      setFreightClass('');
      return;
    }
    if (!units) {
      return;
    }

    if (
      lineItems.packaging &&
      lineItems.packaging.includes('120-') &&
      dimensionsKeys[lineItems.packaging][units].width !== dimensionsValues.width &&
      dimensionsKeys[lineItems.packaging][units].length !== dimensionsValues.length
    ) {
      return;
    }
    const fc = estimateFreightClass(units, dimensionsValues);
    setFreightClass(`${fc}`);
  }, [
    dimensionsValues.height,
    dimensionsValues.length,
    dimensionsValues.weight,
    dimensionsValues.width,
    dimensionsValues.quantity,
    units,
  ]);

  function checkDimensionsValues(): boolean {
    return Object.keys(dimensionsValues).every((key) => {
      if (key === 'quantity') {
        return true;
      }
      return dimensionsValues[key] !== false && dimensionsValues[key] !== '';
    });
  }

  return freightClass;
};
const estimateFreightClass = (units: string, dimensions: Dimensions) => {
  if (units === inLbFormWeightUnitsValue) {
    return tmsCalculatorService.CalculateFreightClass(
      'in',
      'lbs',
      dimensions.length,
      dimensions.width,
      dimensions.height,
      dimensions.weight,
      dimensions.quantity,
    );
  }
  return tmsCalculatorService.CalculateFreightClass(
    'cm',
    'kg',
    dimensions.length,
    dimensions.width,
    dimensions.height,
    dimensions.weight,
    dimensions.quantity,
  );
};
