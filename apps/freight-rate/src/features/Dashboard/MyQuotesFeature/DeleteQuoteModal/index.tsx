import { DeleteModal } from '@/components/Shared/DeleteModal';
import { useDeleteQuote } from '@/hooks/useMyQuotes';

export const DeleteQuoteModal = ({ modalState, setModalState, initialValues }) => {
  const { isLoading, deleteQuote } = useDeleteQuote();

  const onSubmit = async () => {
    if (!initialValues?.id) {
      return;
    }
    await deleteQuote({ id: initialValues.id }, setModalState);
  };

  return (
    <>
      <DeleteModal
        modalState={modalState}
        setModalState={setModalState}
        isLoading={isLoading}
        handleSubmit={onSubmit}
      />
    </>
  );
};
