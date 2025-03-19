import { DeleteModal } from '@/components/Shared/DeleteModal';
import { DWOLLA, STRIPE } from '@/constants/dwolla';
import { useDeleteDwollaPaymentMethod, useDeleteStripePaymentMethod } from '@/hooks/usePayments';

export const DeletePaymentMethodModal = ({
  setDeleteModalState,
  deleteModalState,
  initialValues,
}) => {
  const { isLoading, deleteStripePaymentMethod } = useDeleteStripePaymentMethod();
  const { isDwollaDeleteLoading, deleteDwollaPaymentMethod } = useDeleteDwollaPaymentMethod();
  const onSubmit = async () => {
    if (initialValues.paymentProcessor === STRIPE) {
      await deleteStripePaymentMethod(initialValues.pmId, setDeleteModalState);
      return;
    }
    if (initialValues.paymentProcessor === DWOLLA) {
      await deleteDwollaPaymentMethod(initialValues.pmId, setDeleteModalState);
      return;
    }
  };
  return (
    <DeleteModal
      modalState={deleteModalState}
      setModalState={setDeleteModalState}
      isLoading={isLoading || isDwollaDeleteLoading}
      handleSubmit={onSubmit}
    />
  );
};
