import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { InvoicesListEmptyState } from './InvoicesListEmptyState';
import { InvoicesTableSkeleton } from './InvoicesTableSkeleton';
import { InvoiceItem } from '@/@types/Invoice';
import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';
import { InvoicesTable } from './InvoicesTable';

export const InvoicesFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot>
        <Sidebar />
        <InvoicesMain />
      </DashboardMainSectionSlot>
    </>
  );
};

const InvoicesMain = () => {
  return (
    <div className="flex-1">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <HeadingH1 className="sm:text-3xl text-left">Invoices</HeadingH1>
            <Paragraph>
              Effortlessly handle and customize your invoice information to suit your preferences.
            </Paragraph>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>
      <InvoicesScreen />
    </div>
  );
};

const InvoicesScreen = () => {
  const { isLoading, data } = useSWR<{ invoicesList: InvoiceItem[] | [] }>(
    '/api/v2/get/invoices',
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  return (
    <>
      <div className="pt-12 grid">
        {isLoading && <InvoicesTableSkeleton items={Array.from(Array(3).keys())} />}
        {!isLoading && data?.invoicesList?.length === 0 && <InvoicesListEmptyState />}
        {!isLoading && !!data?.invoicesList?.length && (
          <InvoicesTable invoices={data.invoicesList} />
        )}
      </div>
    </>
  );
};
