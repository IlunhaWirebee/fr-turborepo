import {
  CreateDwollaTransferBody,
  CreatePaymentIntentBody,
  ExtraChargePaidBody,
} from '@/@types/ExtraCharge';
import { DwollaMicroDepositsResponse, StripePaymentTypes } from '@/@types/Payments';
import { fetcher } from '@/lib/fetcher';
import { ApiService } from '@/lib/services';
import { alertState } from '@/states';
import { userState } from '@/states/user';
import { useState } from 'react';
import { useRecoilState, useSetRecoilState } from 'recoil';
import useSWR, { mutate, useSWRConfig } from 'swr';

export const usePayments = () => {
  const getAllCustomerPaymentMethods = (
    customerId?: string,
  ): {
    isLoading: boolean;
    stripePaymentMethods: any[];
    dwollaFundingSources: any[];
    error: any;
    stripeCustomerId: string | undefined;
    defaultPaymentMethod: string | undefined;
    dwollaWeeklyTransactionsSum: number | undefined;
  } => {
    const [userData] = useRecoilState(userState);
    const { isLoading, data, error } = useSWR<{
      stripePaymentMethods: any;
      dwollaFundingSources: any;
      stripeCustomerId: string;
      defaultPaymentMethod: string;
      dwollaWeeklyTransactionsSum: number;
    }>(
      userData.user?.isGodUser && customerId
        ? `/api/v2/get/payments/getAllCustomerPaymentMethods?customerId=${customerId}`
        : '/api/v2/get/payments/getAllCustomerPaymentMethods',
      fetcher,
      {
        revalidateOnFocus: false,
      },
    );

    return {
      isLoading,
      stripePaymentMethods: data?.stripePaymentMethods || [],
      dwollaFundingSources: data?.dwollaFundingSources || [],
      error,
      stripeCustomerId: data?.stripeCustomerId,
      defaultPaymentMethod: data?.defaultPaymentMethod,
      dwollaWeeklyTransactionsSum: data?.dwollaWeeklyTransactionsSum,
    };
  };
  const createPaymentIntent = async (body: CreatePaymentIntentBody): Promise<any> => {
    return ApiService.post('/api/v2/post/payments/stripe/createPaymentIntent', {
      ...body,
      withManualCapture: false,
    });
  };
  const createDwollaTransfer = async (
    body: CreateDwollaTransferBody,
  ): Promise<{ transactionId: string }> => {
    const { transactionId } = await ApiService.post(
      '/api/v2/post/payments/dwolla/createTransfer',
      body,
    );
    return transactionId;
  };

  return { getAllCustomerPaymentMethods, createPaymentIntent, createDwollaTransfer };
};

export const useGetDwollaUnNotifiedCustomer = () => {
  const [userData] = useRecoilState(userState);
  const { isLoading, data } = useSWR<{
    dwollaCustomerId: string | null;
  }>(userData?.user?.customerId ? '/api/v2/get/payments/getDwollaCustomer' : null, fetcher, {
    revalidateOnFocus: false,
  });
  return { isLoading, data };
};

export const useDeletePaymentMethod = () => {
  const { cache } = useSWRConfig();
  const setAlertState = useSetRecoilState(alertState);
  const [isLoading, setIsLoading] = useState(false);

  const deletePaymentMethod = async (
    paymentMethodId: string,
    setDeleteModalState: (value: boolean) => void,
  ) => {
    const deleteErrorMessage = 'Error while deleting payment method.';

    setIsLoading(true);

    try {
      const response = await ApiService.post(`/api/v2/post/payments/deletePaymentMethod`, {
        paymentMethodId,
      });

      if (!response?.success) {
        setAlertState({ show: true, text: deleteErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setDeleteModalState(false);

      cache.delete('/api/v2/get/payments/getAllCustomerPaymentMethods');
      mutate('/api/v2/get/payments/getAllCustomerPaymentMethods');

      setAlertState({ show: true, text: 'Payment method successfully deleted.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, deletePaymentMethod };
};

export const createStripeCustomerInFR = async (values: any) => {
  return await ApiService.post('/api/v2/post/payments/stripe/createStripeCustomer', values);
};
export const useDeleteStripePaymentMethod = () => {
  const { cache } = useSWRConfig();
  const setAlertState = useSetRecoilState(alertState);
  const [isLoading, setIsLoading] = useState(false);

  const deleteStripePaymentMethod = async (
    paymentMethodId: string,
    setDeleteModalState: (value: boolean) => void,
  ) => {
    const deleteErrorMessage = 'Error while deleting payment method.';

    setIsLoading(true);

    try {
      const response = await ApiService.post(`/api/v2/post/payments/stripe/deletePaymentMethod`, {
        paymentMethodId,
      });

      if (!response?.success) {
        setAlertState({ show: true, text: deleteErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setDeleteModalState(false);

      cache.delete('/api/v2/get/payments/getAllCustomerPaymentMethods');
      mutate('/api/v2/get/payments/getAllCustomerPaymentMethods');

      setAlertState({ show: true, text: 'Payment method successfully deleted.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };

  return { isLoading, deleteStripePaymentMethod };
};

export const useMakePaymentMethodAsPrimary = () => {
  const { cache } = useSWRConfig();
  const setAlertState = useSetRecoilState(alertState);
  const [isLoading, setIsLoading] = useState(false);
  const deleteErrorMessage = 'Error while updating payment method.';
  const makePaymentMethodAsPrimary = async (
    paymentMethodId: string,
    last4?: string | null,
    paymentMethodType?: StripePaymentTypes,
  ) => {
    try {
      setIsLoading(true);
      await ApiService.post(`/api/v2/post/payments/makePaymentMethodAsPrimary`, {
        paymentMethodId,
      });

      cache.delete('/api/v2/get/payments/getAllCustomerPaymentMethods');
      mutate('/api/v2/get/payments/getAllCustomerPaymentMethods');
      setIsLoading(false);
      if (last4) {
        const alertPaymentMethodName =
          paymentMethodType === 'card' ? `The card` : 'The bank account';
        setAlertState({
          show: true,
          text: `${alertPaymentMethodName} ending in ${last4} has been selected as the primary payment method.`,
        });
      }
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };
  return { isMakingPaymentMethodAsDefaultLoading: isLoading, makePaymentMethodAsPrimary };
};
export const useDeleteDwollaPaymentMethod = () => {
  const { cache } = useSWRConfig();
  const setAlertState = useSetRecoilState(alertState);
  const [isDwollaDeleteLoading, setIsLoading] = useState(false);

  const deleteDwollaPaymentMethod = async (
    foundingSourceId: string,
    setDeleteModalState: (value: boolean) => void,
  ) => {
    const deleteErrorMessage = 'Error while deleting payment method.';

    setIsLoading(true);

    try {
      const response = await ApiService.post(
        `/api/v2/post/payments/dwolla/deleteDwollaPaymentMethod`,
        {
          foundingSourceId,
        },
      );

      if (!response?.success) {
        setAlertState({ show: true, text: deleteErrorMessage });
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setDeleteModalState(false);

      cache.delete('/api/v2/get/payments/getAllCustomerPaymentMethods');
      mutate('/api/v2/get/payments/getAllCustomerPaymentMethods');

      setAlertState({ show: true, text: 'Payment method successfully deleted.' });
    } catch (error) {
      console.error('error', error);
      setAlertState({ show: true, text: deleteErrorMessage });
      setIsLoading(false);
    }
  };

  return { isDwollaDeleteLoading, deleteDwollaPaymentMethod };
};

export const useAddDwollaFS = () => {
  const { cache } = useSWRConfig();

  const createDwollaFundingSource = async (values: any): Promise<any> => {
    const response = await ApiService.post(
      '/api/v2/post/payments/dwolla/createUnverifiedFoundingSource',
      {
        bankData: values,
      },
    );
    return response;
  };

  const verifyDwollaMicroDeposits = async (
    fundingSourceId: string,
    microDeposit1: string,
    microDeposit2: string,
  ): Promise<DwollaMicroDepositsResponse> => {
    const response = await ApiService.post('/api/v2/post/payments/dwolla/verifyMicroDeposits', {
      fundingSourceId,
      microDeposit1,
      microDeposit2,
    });
    if (response.success) {
      refreshPaymentMethods();
    }

    return response;
  };
  const refreshPaymentMethods = () => {
    cache.delete('/api/v2/get/payments/getAllCustomerPaymentMethods');
    mutate('/api/v2/get/payments/getAllCustomerPaymentMethods');
  };
  return { createDwollaFundingSource, verifyDwollaMicroDeposits, refreshPaymentMethods };
};
export const useExtraChargePayment = ({ setIsTransactionProcessing }) => {
  const { cache } = useSWRConfig();
  const setAlertState = useSetRecoilState(alertState);

  const extraChargePaid = async (body: ExtraChargePaidBody) => {
    ApiService.post('/api/v2/post/payments/extraChargePaid', body)
      .then(() => {
        cache.delete(`/api/v2/get/getAllShipmentDetails/${body.shipmentId}`);
        cache.delete(`/api/v2/get/getShipmentPaymentsDetails/${body.shipmentId}`);
        cache.delete(`/api/v2/get/getShipmentActivityLogs/${body.shipmentId}`);

        mutate(`/api/v2/get/getAllShipmentDetails/${body.shipmentId}`);
        mutate(`/api/v2/get/getShipmentPaymentsDetails/${body.shipmentId}`);
        mutate(`/api/v2/get/getShipmentActivityLogs/${body.shipmentId}`);
      })
      .catch((error) => {
        console.error('error', error);
        setAlertState({
          show: true,
          text: 'An error occurred while updating shipment.',
        });
      })
      .finally(() => {
        setIsTransactionProcessing(false);
      });
  };

  return { extraChargePaid };
};
