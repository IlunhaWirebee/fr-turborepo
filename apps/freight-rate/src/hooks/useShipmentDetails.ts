import { ShipmentDetails } from '@/@types/Shipments';
import { fetcher } from '@/lib/fetcher';
import { useRouter } from 'next/router';
import useSWR from 'swr';

export const useShipmentDetails = () => {
  const router = useRouter();
  const getAllShipmentDetails = (shipmentId: string) => {
    const { data, error, isLoading } = useSWR<{ shipmentDetails: ShipmentDetails }>(
      `/api/v2/get/getAllShipmentDetails/${shipmentId}`,
      fetcher,
      {
        revalidateOnFocus: false,
      },
    );
    if (error && error.response.status === 404) {
      router.push('/404');
    }

    return { isLoading, shipmentDetails: data?.shipmentDetails, error };
  };
  const getShipmentPaymentsDetails = (shipmentId) => {
    const { data, error, isLoading, mutate } = useSWR<{ paymentDetails: any }>(
      `/api/v2/get/getShipmentPaymentsDetails/${shipmentId}`,
      fetcher,
      {
        revalidateOnFocus: false,
      },
    );
    if (error && error.response.status === 404) {
      router.push('/404');
    }

    return {
      isPaymentDetailsLoading: isLoading,
      paymentDetails: data?.paymentDetails,
      error,
      mutateShipmentPayments: mutate,
    };
  };
  const getShipmentActivityLogs = (shipmentId) => {
    const { data, error, isLoading } = useSWR<{ shipmentLogs: any }>(
      `/api/v2/get/getShipmentActivityLogs/${shipmentId}`,
      fetcher,
      {
        revalidateOnFocus: false,
      },
    );
    if (error && error?.response?.status === 404) {
      router.push('/404');
    }

    return { isLoading, shipmentLogs: data?.shipmentLogs || [], error };
  };
  return { getAllShipmentDetails, getShipmentActivityLogs, getShipmentPaymentsDetails };
};
