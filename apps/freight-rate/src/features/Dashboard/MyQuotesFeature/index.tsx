import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { useState } from 'react';
import { useGetDefaultUnit } from '@/hooks/useItemCatalog';
import { useGetQuotes } from '@/hooks/useMyQuotes';
import { MyQuotesSkeleton } from './MyQuotesSkeleton';
import { MyQuotesEmptyState } from './MyQuotesEmptyState';
import { DeleteQuoteModal } from './DeleteQuoteModal';
import { QuotesTable } from './QuotesTable';

export const MyQuotesFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot>
        <Sidebar />
        <MyQuotes />
      </DashboardMainSectionSlot>
    </>
  );
};

const MyQuotes = () => {
  return (
    <div className="flex-1">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <HeadingH1 className="sm:text-3xl text-left">My quotes</HeadingH1>
            <Paragraph>Manage quote information and preferences.</Paragraph>
          </DashboardHeaderLeftSlot>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>
      <MyQuotesScreen />
    </div>
  );
};

const MyQuotesScreen = () => {
  const [deleteModalState, setDeleteModalState] = useState(false);
  const [initialValues, setInitialValues] = useState({});
  useGetDefaultUnit();
  const { isLoading, quotesList } = useGetQuotes();

  return (
    <div className="pt-7 grid gap-6">
      <>
        {!isLoading && quotesList.length > 0 && (
          <QuotesTable
            setInitialValues={setInitialValues}
            setDeleteModalState={setDeleteModalState}
            quotesList={quotesList || []}
          />
        )}
        {isLoading && <MyQuotesSkeleton quotesList={Array.from(Array(3).keys())} />}
        {!isLoading && quotesList.length === 0 && <MyQuotesEmptyState />}
      </>

      <DeleteQuoteModal
        modalState={deleteModalState}
        setModalState={setDeleteModalState}
        initialValues={initialValues}
      />
    </div>
  );
};
