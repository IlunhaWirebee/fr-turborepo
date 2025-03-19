import { ReactNode } from 'react';
import { Preloader } from '@/components/Shared/Preloader';
import { Dialog, DialogContent } from '../Dialog';
import { cn } from '@/lib/utils';
import { AlertCircle } from '@/components/Shared/Icons';
import { Button } from '@/components/Shared/Button';
interface ModalProps {
  className?: string;
  children?: ReactNode;
  onCloseModal?: () => void;
  onCloseByClickOnBackdrop?: boolean;
  showCloseIcon?: boolean;
  closeIconClassName?: string;
  isLoading?: boolean;
  loadingBody?: ReactNode;
  isError?: boolean;
  errorBody?: ReactNode;
  modalState: boolean;
  overlayClassName?: string;
  closeModal?: () => void;
}

export const Modal = ({
  className,
  children,
  onCloseModal,
  onCloseByClickOnBackdrop = true,
  showCloseIcon = true,
  closeIconClassName,
  isLoading,
  loadingBody,
  isError,
  errorBody,
  modalState,
  overlayClassName,
  closeModal,
}: ModalProps) => {
  return (
    <Dialog open={modalState} onOpenChange={onCloseModal}>
      <DialogContent
        onOpenAutoFocus={(e) => {
          e.preventDefault();
        }}
        className={cn('w-[400px]', className)}
        onCloseByClickOnBackdrop={onCloseByClickOnBackdrop}
        showCloseIcon={showCloseIcon}
        closeIconClassName={closeIconClassName}
        overlayClassName={overlayClassName}
        onCloseModalByCustomOverlay={onCloseModal}
      >
        {isLoading && !isError && (
          <>
            <Preloader className="m-auto text-freight-rate-primary-600 block w-[72px] h-[72px] mb-4" />
            {loadingBody ? (
              loadingBody
            ) : (
              <>
                <div className="text-lg font-semibold mb-1 text-gray-900">
                  Please Wait, Loading in Progress
                </div>
              </>
            )}
          </>
        )}
        {isError && (
          <>
            <div className="p-[18px] rounded-full mx-auto mb-4 bg-error-100 ">
              <AlertCircle className="text-error-600 w-9 h-9" />
            </div>

            {errorBody ? (
              errorBody
            ) : (
              <>
                <div className="text-lg font-semibold mb-1 text-gray-900">Server error</div>
                <div className="text-sm text-gray-600 text-center mb-4">
                  Server error. Please try again.
                </div>

                <Button
                  variant={'tertiary'}
                  className="w-full max-w-[400px] mx-auto"
                  onClick={() => {
                    onCloseModal?.();
                  }}
                >
                  Try again
                </Button>
              </>
            )}
          </>
        )}
        {!isLoading && !isError && children}
      </DialogContent>
    </Dialog>
  );
};
