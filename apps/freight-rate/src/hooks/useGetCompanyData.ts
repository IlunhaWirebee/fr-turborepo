import { ContactDataValues } from '@/@types/dashboard';
import { ApiService } from '@/lib/services';
import { useEffect, useState } from 'react';

export const useGetCompanyData = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [initialValues, setInitialValues] = useState<ContactDataValues>({
    companyName: '',
    officeNumber: '',
    email: '',
    invoiceAddress: {
      address: {
        streetAddress: '',
        streetAddressTwo: '',
        city: '',
        state: '',
        zipCode: '',
        country: 1,
      },
      contactName: '',
      email: '',
    },

    mobileNumber: '',
    fax: '',
    website: '',
    avatar: '',
    companyId: '',
  });

  useEffect(() => {
    ApiService.get('/api/v2/get/getCompanyInfo').then((data) => {
      if (!data?.companyData) {
        return;
      }

      const { name, phone, mobile, fax, webAddress, invoiceAddress, avatar, companyId } =
        data.companyData;
      const cityStateZipCode =
        invoiceAddress?.address?.city && invoiceAddress?.address?.zipCode
          ? `${invoiceAddress?.address?.city}, ${invoiceAddress?.address?.state}, ${invoiceAddress?.address?.zipCode}`
          : '';
      setInitialValues({
        companyName: name,
        officeNumber: phone,
        email: invoiceAddress?.email,
        address1: invoiceAddress?.address?.streetAddress,
        address2: invoiceAddress?.address?.streetAddressTwo,
        city: invoiceAddress?.address?.city,
        state: invoiceAddress?.address?.state,
        zipCode: invoiceAddress?.address?.zipCode,
        cityStateZipCode,
        invoiceAddress,
        mobileNumber: mobile,
        fax: fax,
        website: webAddress,
        avatar: avatar ? avatar : '',
        companyId,
      });
      setIsLoading(false);
    });
  }, []);

  return { isLoading, initialValues };
};
