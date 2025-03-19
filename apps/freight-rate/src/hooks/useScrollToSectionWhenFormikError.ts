import { FormikErrors, useFormikContext } from 'formik';
import { useEffect } from 'react';

export const useScrollToSectionWhenFormikError = (sectionId: string) => {
  const { submitCount, isValid, errors } = useFormikContext<{
    submitCount: number;
    isValid: boolean;
    errors: FormikErrors<any>;
  }>();
  useEffect(() => {
    if (isValid || Object.keys(errors).length <= 0) {
      return;
    }
    const element = document.querySelector(sectionId);
    if (!element) {
      return;
    }

    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [submitCount]);

  return null;
};
