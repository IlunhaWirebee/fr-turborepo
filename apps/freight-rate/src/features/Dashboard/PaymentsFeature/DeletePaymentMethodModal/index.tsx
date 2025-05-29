import { DeleteModal } from '@/components/Shared/DeleteModal';
import { useDeleteStripePaymentMethod } from '@/hooks/usePayments';

export const DeletePaymentMethodModal = ({
  setDeleteModalState,
  deleteModalState,
  initialValues,
}) => {
  const { isLoading, deleteStripePaymentMethod } = useDeleteStripePaymentMethod();

  const onSubmit = async () => {
    await deleteStripePaymentMethod(initialValues.pmId, setDeleteModalState);
  };
  return (
    <DeleteModal
      modalState={deleteModalState}
      setModalState={setDeleteModalState}
      isLoading={isLoading}
      handleSubmit={onSubmit}
    />
  );
};
