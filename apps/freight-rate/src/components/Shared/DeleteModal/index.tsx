import { Modal } from '@/components/Shared/Modal';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Button } from '@/components/Shared/Button';
import { Trash } from '@/components/Shared/Icons';

export type DeleteModalProps = {
  modalState: boolean;
  setModalState: (value: boolean) => void;
  handleSubmit?: any;
  isLoading?: boolean;
  deleteText?: string;
};

export const DeleteModal = ({
  modalState,
  setModalState,
  isLoading,
  handleSubmit,
  deleteText = 'Are you sure you want to delete this section? This action cannot be undone. Please confirm your decision to proceed with the deletion.',
}: DeleteModalProps) => {
  return (
    <>
      <Modal
        modalState={modalState}
        className="p-6 items-start md:w-[400px] max-w-[400px] w-[90vw] min-w-[330px]"
        closeIconClassName="top-[26px] right-[26px] w-6 h-6"
        onCloseModal={() => {
          setModalState(false);
        }}
      >
        <div className="flex flex-col gap-4">
          <div className="w-12 h-12  bg-red-100 rounded-[28px] border-8 border-red-50 justify-center items-center inline-flex">
            <Trash className="w-6 h-6 relative flex-col justify-start items-start flex text-error-600" />
          </div>
          <div className="flex flex-col gap-1">
            <HeadingH4>Delete confirmation</HeadingH4>
            <Paragraph className="text-sm">{deleteText}</Paragraph>
          </div>
        </div>

        <div className="w-full mt-8 flex justify-between gap-3">
          <Button
            variant={'tertiary-gray'}
            className="w-full"
            onClick={() => {
              setModalState(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant={'tertiary'}
            className="w-full"
            type="submit"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={isLoading}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
};
