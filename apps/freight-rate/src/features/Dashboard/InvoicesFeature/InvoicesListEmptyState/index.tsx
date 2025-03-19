import { Paragraph } from '@/components/Typography/Paragraph';
import { File_06 } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';

export const InvoicesListEmptyState = ({}) => {
  return (
    <div className="w-full border rounded-xl border-gray-200 bg-white p-14 flex flex-col items-center justify-center gap-3">
      <div
        className={`w-11 h-11 bg-gray-100 rounded-full border-[7px] border-gray-50 justify-center items-center inline-flex mx-auto`}
      >
        <File_06 className="w-5 h-5 text-gray-600" />
      </div>
      <div className="flex flex-col justify-center gap-1">
        <HeadingH4 className="text-center">Your invoice list is empty</HeadingH4>
        <Paragraph className="text-center text-sm">It seems there are no invoices.</Paragraph>
      </div>
    </div>
  );
};
