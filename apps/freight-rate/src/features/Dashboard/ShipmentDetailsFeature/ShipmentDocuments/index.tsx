import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/Shared/Accordion';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { File_04 } from '@/components/Shared/Icons';
import { format } from 'date-fns';
import Link from 'next/link';
import { Fragment } from 'react';

export const ShipmentDocuments = ({ isLoading, shipmentDocuments }) => {
  return (
    <Accordion type="multiple" defaultValue={['documents', '']}>
      <AccordionItem
        value={`documents`}
        className="border border-gray-300 bg-white rounded-xl  data-[state=open]:pb-0"
      >
        <AccordionTrigger className="px-6 py-[21px] hover:no-underline items-start [&[data-state]>svg]:w-5 [&[data-state]>svg]:h-5">
          <div className="flex flex-col gap-1 items-start">
            <HeadingH4>Documents</HeadingH4>
            <Paragraph className="text-sm text-left">
              Here are all the documents associated with your shipment.
            </Paragraph>
          </div>
        </AccordionTrigger>
        <AccordionContent className="pt-0 w-full" childrenClassName="pb-0">
          <div className="overflow-auto" style={{ maxWidth: 'calc(100vw - 32px)' }}>
            <div className="grid grid-cols-[165px_1fr_116px] min-w-[460px]">
              <div className="px-6 py-[13px] bg-gray-50 border-t border-b border-gray-200 text-xs leading-[18px] text-gray-600">
                Document
              </div>
              <div className="px-6 py-[13px] bg-gray-50 border-t border-b border-gray-200 text-xs leading-[18px] text-gray-600">
                Date
              </div>
              <div className="px-6 py-[13px] bg-gray-50 border-t border-b border-gray-200">
                {''}
              </div>
              {isLoading && (
                <>
                  <div className="py-4 px-6 flex gap-3">
                    <div className="w-20 h-6 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                  <div className="py-4 px-6 flex gap-3">
                    <div className="w-20 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                  <div className="py-4 px-6 flex gap-3">
                    <div className="w-20 h-5 bg-gray-200 animate-pulse rounded-md"></div>
                  </div>
                </>
              )}
              {!isLoading && !shipmentDocuments?.length && (
                <>
                  <div className="py-4 px-6 flex gap-3  col-span-3">
                    <Paragraph className="text-sm text-gray-900 font-medium">
                      No documents available
                    </Paragraph>
                  </div>
                </>
              )}
              {!isLoading &&
                !!shipmentDocuments?.length &&
                shipmentDocuments.map((document, index) => {
                  return (
                    <Fragment key={index}>
                      <div className="py-4 px-6 flex gap-3 items-center">
                        <div className="grid place-content-center w-8 h-8 min-w-8 bg-golden-100 rounded-full">
                          <File_04 className="w-5 h-5 text-warning-350" />
                        </div>

                        <Paragraph className="text-sm text-gray-900 font-medium">
                          {document.attachmentType}
                        </Paragraph>
                      </div>
                      <div className="py-4 px-6 flex items-center">
                        <Paragraph className="text-sm text-gray-900 font-medium">
                          {format(new Date(document.createdAt), 'MMM d, yyyy')}{' '}
                        </Paragraph>
                      </div>
                      <div className="py-4 px-6 flex items-center">
                        <Link
                          className="text-sm text-golden-700 font-semibold"
                          href={document.attachmentUrl}
                        >
                          Download
                        </Link>
                      </div>
                    </Fragment>
                  );
                })}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
