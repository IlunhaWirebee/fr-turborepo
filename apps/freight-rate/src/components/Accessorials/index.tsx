import { useFormikContext } from 'formik';
import { useAccessorialsChange } from '@/hooks/useAccessorialsChange';
import { Modal } from '../Shared/Modal';
import { useState } from 'react';
import { FormSelect } from '@/components/Shared/Select';
import { FormCheckbox } from '@/components/Shared/Checkbox';
import { cn } from '@/lib/utils';
import { Button } from '@/components/Shared/Button';

export const Accessorials = ({ fieldName }) => {
  const { setFieldValue, validateField, values } = useFormikContext<{
    setFieldValue: (name: string, value: string) => void;
  }>();
  const [modalState, setModalState] = useState({ openState: false, activeAccessoriaCode: '' });
  const {
    accessorialTypes,
    selectedAccessorials,
    accessorialCategoryName,
    accessorials,
    activeAssessorialId,
  } = useAccessorialsChange(fieldName);
  const liftgateCode = fieldName === 'origin' ? 'LFTP' : 'LFTD';
  const liftgateManualDisabledFieldName = `${fieldName}LiftgateManuallyDisabled`;

  return (
    <div className="relative">
      <FormSelect
        values={accessorialTypes}
        placeholder="Select location type"
        label="Location type"
        name={`${fieldName}AccessorialsType`}
        selectValueClassName="text-gray-900"
        onChange={(name, value) => {
          setFieldValue(accessorialCategoryName, []);
          setFieldValue(`${fieldName}AccessorialsType`, value);
          setFieldValue(liftgateManualDisabledFieldName, false);
          setTimeout(() => {
            validateField(`${fieldName}AccessorialsType`);
          }, 10);
        }}
        cutLongSelectedNames
        cutLongSelectedNamesLength={30}
      />
      <div className="mt-4">
        {selectedAccessorials &&
          selectedAccessorials.map((accessorial, index) => {
            if (!accessorial) {
              return;
            }

            return (
              <div className="py-[5px]" key={index}>
                <FormCheckbox
                  onChange={(e) => {
                    if (!e && activeAssessorialId === accessorial.accessorialId) {
                      setModalState({
                        openState: true,
                        activeAccessoriaCode: accessorial.accessorialCode,
                      });
                      return;
                    }
                    if (e) {
                      setFieldValue(accessorialCategoryName, [
                        ...accessorials,
                        accessorial.accessorialCode,
                      ]);
                      if (accessorial.accessorialCode === liftgateCode) {
                        setFieldValue(liftgateManualDisabledFieldName, false);
                      }
                      if (
                        activeAssessorialId &&
                        activeAssessorialId === accessorial.accessorialId
                      ) {
                        setFieldValue(
                          `${fieldName}AccessorialBusinesDockAndForkliftSelected`,
                          true,
                        );
                      }

                      return;
                    }
                    const filteredValues = accessorials.filter(
                      (item) => item !== accessorial.accessorialCode,
                    );
                    setFieldValue(accessorialCategoryName, filteredValues);
                  }}
                  checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                  variant={'secondary'}
                  labelClassName={cn(
                    'text-gray-700 text-sm',
                    accessorial?.disabled && 'text-gray-400',
                  )}
                  checked={accessorials.includes(accessorial.accessorialCode)}
                  name={accessorial.accessorialCode}
                  label={accessorial.accessorialName}
                  id={accessorial.accessorialCode}
                  disabled={accessorial.disabled}
                />
              </div>
            );
          })}
      </div>
      <Modal
        modalState={modalState.openState}
        className="sm:w-[500px] w-[320px]"
        isLoading={false}
        showCloseIcon={false}
        onCloseModal={() => {
          setModalState({ openState: false, activeAccessoriaCode: '' });
        }}
      >
        <>
          <div className="text-lg font-semibold mb-1 text-gray-900">Are you sure?</div>
          <div className="text-sm text-gray-600 text-center">
            For safety and liability, carriers will not allow loading/offloading of freight by hand.
            If the shipper/receiver does not have the proper equipment, i.e. forklift or dock,
            tailgate/liftgate will be used and the fee applied to your invoice. By continuing, you
            are confirming that the shipper/receiver has the proper equipment to load/offload the
            freight.
          </div>
          <div className="flex gap-5 items-end">
            <Button
              variant={'tertiary'}
              className="mt-5"
              onClick={() => {
                const filteredValues = accessorials.filter(
                  (item) => item !== modalState.activeAccessoriaCode,
                );
                setFieldValue(accessorialCategoryName, filteredValues);
                setFieldValue(`${fieldName}AccessorialBusinesDockAndForkliftSelected`, false);
                if (modalState.activeAccessoriaCode === liftgateCode) {
                  setFieldValue(liftgateManualDisabledFieldName, true);
                }
                setModalState({ openState: false, activeAccessoriaCode: '' });
              }}
            >
              I Agree
            </Button>
            <Button
              variant={'secondary'}
              onClick={() => setModalState({ openState: false, activeAccessoriaCode: '' })}
            >
              Cancel
            </Button>
          </div>
        </>
      </Modal>
    </div>
  );
};
