import { Paragraph } from '@/components/Typography/Paragraph';
import { useUpdateDefaultUnits } from '@/hooks/useItemCatalog';
import { FormSelect } from '@/components/Shared/Select';
import { unitsList } from '@/components/LineItems/Constants';
import { Formik } from 'formik';
import { useRecoilValue } from 'recoil';
import { unitsState } from '@/states/company';

export const DefaultUnits = () => {
  const { defaultUnits, isLoading } = useRecoilValue(unitsState);
  const { isUpdateActionLoading, updateDefaultUnits } = useUpdateDefaultUnits();

  const initialValues = { defaultUnits: defaultUnits || 'in/lb' };
  return (
    <Formik
      enableReinitialize={true}
      initialValues={initialValues}
      validateOnBlur={false}
      onSubmit={() => {}}
    >
      <>
        {isLoading && <DefaultUnitsSkeleton />}
        {!isLoading && (
          <div>
            <FormSelect
              name="defaultUnits"
              values={unitsList}
              placeholder="Units"
              className="w-[245px] mb-2 bg-white"
              labelInsideItemText="Units"
              selectValueClassName="text-gray-900"
              selectContentClassName="z-[101]"
              disabled={isUpdateActionLoading}
              onChange={(name, value) => {
                updateDefaultUnits(value);
              }}
            />
            <Paragraph className="text-sm ">Default units of measure.</Paragraph>
          </div>
        )}
      </>
    </Formik>
  );
};

export const DefaultUnitsSkeleton = ({ withText = true }) => {
  return (
    <div className="flex gap-2 flex-col">
      <div className="w-[245px] h-10 bg-gray-200 rounded-lg animate-pulse" />
      {withText && <div className="w-[190px] h-5 bg-gray-200 rounded-lg animate-pulse" />}
    </div>
  );
};
