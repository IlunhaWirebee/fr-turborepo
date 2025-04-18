import { Input } from '@/components/Shared/Input';
import { Form, Formik } from 'formik';
import { useEffect } from 'react';

export const SearchForm = ({
  search,
  value = '',
  placeholder = 'Search',
}: {
  search?: (search: string) => void;
  value?: string;
  placeholder?: string;
}) => (
  <Formik onSubmit={() => {}} initialValues={{ search: value }}>
    {({ values, setFieldValue }) => {
      useEffect(() => {
        if (!value) {
          return;
        }
        if (values.search) {
          return;
        }
        setFieldValue('search', value, false);
      }, [value]);

      return (
        <Form className="w-full max-w-[300px]">
          <Input
            autoComplete="off"
            clearable
            className="w-full max-w-[300px]"
            inputClassName="bg-white"
            clearIconClassName="top-2"
            name="search"
            placeholder={placeholder}
            onClear={() => search?.('')}
            onKeyUp={() => {
              search?.(values.search ?? '');
            }}
          />
        </Form>
      );
    }}
  </Formik>
);
