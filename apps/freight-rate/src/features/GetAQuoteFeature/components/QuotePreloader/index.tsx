import { useEffect, useState } from 'react';
import { Modal } from '@/components/Shared/Modal';

enum ModalLoadingSteps {
  INITIAL = 'initial',
  STILL_SEARCHING = 'still-searching',
  THIS_IS_TAKING_LONGER = 'this-is-taking-longer',
  STILL_CHECKING = 'still-checking',
}
export const QuotePreloader = ({
  quotesResponseError,
  setQuotesResponseError,
  setLoading,
  modalState,
}) => {
  const [loadingType, setLoadingType] = useState<ModalLoadingSteps>(ModalLoadingSteps.INITIAL);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadingType(ModalLoadingSteps.STILL_SEARCHING);
    }, 45_000);

    const timer2 = setTimeout(() => {
      setLoadingType(ModalLoadingSteps.THIS_IS_TAKING_LONGER);
    }, 90_000);

    const timer3 = setTimeout(() => {
      setLoadingType(ModalLoadingSteps.STILL_CHECKING);
    }, 135_000);

    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [setLoadingType]);
  return (
    <Modal
      modalState={modalState}
      className="sm:w-[400px] w-[320px]"
      isLoading={!quotesResponseError.state}
      onCloseByClickOnBackdrop={false}
      showCloseIcon={quotesResponseError.state}
      onCloseModal={() => {
        setLoading(false);
        setQuotesResponseError({ state: false, type: '' });
      }}
      loadingBody={<LoadingBody loadingType={loadingType} />}
      isError={quotesResponseError.state}
      errorBody={
        <>
          <div className="text-lg font-semibold mb-1 text-gray-900">Unable to retrieve rates</div>
          <div className="text-sm text-gray-600 text-center">
            It appears the rates are taking a quick coffee break. No LTL quotes found on this
            attempt. Please try again in about a minute or so.
          </div>
        </>
      }
    ></Modal>
  );
};

const LoadingBody = ({ loadingType }: { loadingType: ModalLoadingSteps }) => {
  if (loadingType === ModalLoadingSteps.STILL_SEARCHING) {
    return (
      <>
        <div className="text-lg font-semibold mb-1 text-gray-900">Still Searching...</div>
        <div className="text-sm text-gray-600 text-center">
          Please wait while we are searching for best carriers for your shipment. Thank you for your
          patience.
        </div>
      </>
    );
  }
  if (loadingType === ModalLoadingSteps.THIS_IS_TAKING_LONGER) {
    return (
      <>
        <div className="text-lg font-semibold mb-1 text-gray-900">This is taking longer...</div>
        <div className="text-sm text-gray-600 text-center">
          Please wait while we are searching for best carriers for your shipment. Thank you for your
          patience.
        </div>
      </>
    );
  }
  if (loadingType === ModalLoadingSteps.STILL_CHECKING) {
    return (
      <>
        <div className="text-lg font-semibold mb-1 text-gray-900">Still checking sources...</div>
        <div className="text-sm text-gray-600 text-center">
          Please wait while we are searching for best carriers for your shipment. Thank you for your
          patience.
        </div>
      </>
    );
  }
  return (
    <>
      <div className="text-lg font-semibold mb-1 text-gray-900">Search is in Progress...</div>
      <div className="text-sm text-gray-600 text-center">
        Please wait while we are searching for best carriers for your shipment. Thank you for your
        patience.
      </div>
    </>
  );
};
