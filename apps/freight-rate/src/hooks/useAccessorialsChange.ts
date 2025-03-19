import {
  destinationAccessorialsTypes,
  originAccessorialsTypes,
  taiAccessorials,
} from '@/components/Accessorials/Constants';
import { FormikValues, useFormikContext } from 'formik';
import { useEffect, useState } from 'react';

export const useAccessorialsChange = (fieldName: string) => {
  const { values, setFieldValue } = useFormikContext<{
    values: FormikValues;
    setFieldValue: (name: string, value: string) => void;
  }>();
  type AccessorialType = {
    accessorialCode: string;
    accessorialId: number;
    accessorialName: string;
    disabled?: boolean;
  };

  const [selectedAccessorials, setSelectedAccessorials] = useState<AccessorialType[]>([]);

  const accessorialCategoryName = `${fieldName}Accessorials`;

  const accessorialTypes =
    accessorialCategoryName === 'originAccessorials'
      ? originAccessorialsTypes
      : destinationAccessorialsTypes;

  const selectedAccessorialsType = accessorialTypes.find(
    (accessorialType) => accessorialType.value === values[`${accessorialCategoryName}Type`],
  );
  const disabledAssessorialId = selectedAccessorialsType?.disableAccessorialIds[0];
  const activeAssessorialId = selectedAccessorialsType?.activeAccessorialIds[0];

  useEffect(() => {
    const selectedAccessorialsItems: any = selectedAccessorialsType?.taiAccessorialIds.map((id) => {
      const accessorial = taiAccessorials.find((accessorial) => accessorial.accessorialId === id);
      if (!accessorial) {
        return;
      }
      if (
        activeAssessorialId === id &&
        values[`${fieldName}AccessorialBusinesDockAndForkliftSelected`]
      ) {
        const accessorialCodes = new Set([
          ...values[accessorialCategoryName],
          accessorial.accessorialCode,
        ]);

        setFieldValue(accessorialCategoryName, Array.from(accessorialCodes));
      }
      return {
        ...accessorial,
        disabled: disabledAssessorialId === id,
      };
    });

    setSelectedAccessorials(selectedAccessorialsItems);
  }, [values[`${accessorialCategoryName}Type`]]);

  return {
    accessorialTypes,
    selectedAccessorials,
    accessorialCategoryName,
    accessorials: values[accessorialCategoryName],
    activeAssessorialId,
  };
};
