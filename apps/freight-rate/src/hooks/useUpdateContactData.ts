import { ApiService } from '@/lib/services';
import { useSetRecoilState } from 'recoil';
import { alertState } from '@/states';
import { ContactDataValues } from '@/@types/dashboard';
import { preparePhoneToTAIApi } from '@/lib/helpers';
import useSWR, { mutate, useSWRConfig } from 'swr';
import { fetcher } from '@/lib/fetcher';

export const useUpdateContactData = () => {
  const { cache } = useSWRConfig();

  const getAccountingProfileData = () => {
    const { data } = useSWR<{ accountingProfileData: any }>(
      `/api/v2/get/getAccountingProfileData`,
      fetcher,
      {
        revalidateOnFocus: false,
      },
    );
    return { accountingProfileData: data?.accountingProfileData || {} };
  };
  const setAlertState = useSetRecoilState(alertState);
  const updateContactData = async (values: ContactDataValues, accountingProfileData: any) => {
    const body = {
      name: values.companyName,
      phone: preparePhoneToTAIApi(values.officeNumber),
      mobile: preparePhoneToTAIApi(values.mobileNumber),
      fax: preparePhoneToTAIApi(values.fax),
      webAddress: values.website,
      invoiceAddress: {
        address: {
          streetAddress: values.address1,
          streetAddressTwo: values.address2,
          city: values.city,
          state: values.state,
          zipCode: values.zipCode,
          country: 1,
        },
        contactName: values.invoiceAddress.contactName,
        email: values.email,
      },
    };
    try {
      const response = await ApiService.post('/api/v2/post/updateCompanyInfo', body, {
        timeout: 60000,
      });
      if (!response?.success) {
        setAlertState({
          text: 'Server error. Please try again later.',
          show: true,
        });
        cache.delete('/api/v2/get/getAccountingProfileData');
        mutate('/api/v2/get/getAccountingProfileData');
        return;
      }

      setAlertState({
        text: 'Company updated successfully',
        show: true,
      });
      return response;
    } catch (e) {
      setAlertState({
        text: 'Server error. Please try again later.',
        show: true,
      });
      console.error(e);
    }
  };
  const updateCompanyLogo = async (avatar: string, companyId: string) => {
    try {
      const response = await ApiService.post('/api/v2/post/updateCompanyLogo', {
        avatar,
        companyId,
      });
      if (!response?.success) {
        return;
      }

      return response;
    } catch (e) {
      setAlertState({
        text: 'Server error. Please try again later.',
        show: true,
      });
      console.error(e);
    }
  };
  const deleteCompanyLogo = async (companyId: string) => {
    try {
      const response = await ApiService.post('/api/v2/post/deleteCompanyLogo', {
        companyId,
      });
      if (!response?.success) {
        return;
      }

      return response;
    } catch (e) {
      setAlertState({
        text: 'Server error. Please try again later.',
        show: true,
      });
      console.error(e);
    }
  };
  const updateCompanyName = async (companyName: string) => {
    try {
      return await ApiService.post('/api/v2/post/updateCompanyName', {
        companyName,
      });
    } catch (e) {
      console.error(e);
    }
  };

  return {
    updateContactData,
    updateCompanyLogo,
    deleteCompanyLogo,
    getAccountingProfileData,
    updateCompanyName,
  };
};
