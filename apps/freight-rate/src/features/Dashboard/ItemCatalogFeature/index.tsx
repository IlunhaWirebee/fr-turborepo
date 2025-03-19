import { Sidebar } from '@/components/Dashboard/Sidebar';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { Paragraph } from '@/components/Typography/Paragraph';
import { DashboardMainSectionSlot } from '@/components/Dashboard/MainSlot';
import {
  DashboardHeaderContentSlot,
  DashboardHeaderLeftSlot,
  DashboardHeaderMainSlot,
} from '@/components/Dashboard/DashboardHeader';
import { Button } from '@/components/Shared/Button';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { CheckDone } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { AddItemModal } from './AddItemModal';
import { ItemsList } from './ItemsList';
import { useGetDefaultUnit, useGetItemCatalog } from '@/hooks/useItemCatalog';
import { ItemCatalogForm } from '@/@types/TAI';
import { UpdateItemModal } from './UpdateItemModal';
import { DeleteItemCatalog } from './DeleteItemCatalog';
import { ItemTableHeader } from './ItemTableHeader';
import { ItemsTableSkeleton } from './ItemsTableSkeleton';
import { DefaultUnits } from './DefaultUnits';
import { Table } from '@/components/Shared/Table';

export const ItemCatalogFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot>
        <Sidebar />
        <ItemCatalog />
      </DashboardMainSectionSlot>
    </>
  );
};

const ItemCatalog = () => {
  const [addModalState, setAddModalState] = useState(false);

  return (
    <div className="flex-1">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <HeadingH1 className="sm:text-3xl text-left">Item catalog</HeadingH1>
            <Paragraph>
              Your item catalog comprises all the shipments you've dispatched from.
            </Paragraph>
          </DashboardHeaderLeftSlot>
          <Button
            variant={'tertiary-gray'}
            className="flex gap-2 items-center font-semibold"
            onClick={() => {
              setAddModalState(true);
            }}
          >
            <PlusIcon className="w-5 h-5" strokeWidth={2} /> <span>Add new item</span>
          </Button>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>
      <ItemCatalogScreen setAddModalState={setAddModalState} addModalState={addModalState} />
    </div>
  );
};

const ItemCatalogScreen = ({ setAddModalState, addModalState }) => {
  const { isLoading, itemCatalogList } = useGetItemCatalog();
  const [updateModalState, setUpdateModalState] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState(false);
  const [initialValues, setInitialValues] = useState({});
  useGetDefaultUnit();

  return (
    <div className="pt-12 grid gap-5">
      <DefaultUnits />
      {!isLoading && !itemCatalogList?.length ? (
        <ItemCatalogEmptyState setAddModalState={setAddModalState} />
      ) : (
        ''
      )}
      {isLoading && (
        <ItemsTableSkeleton
          items={itemCatalogList?.length ? itemCatalogList.length : Array.from(Array(3).keys())}
        />
      )}
      {!isLoading && itemCatalogList?.length ? (
        <ItemCatalogTable
          itemCatalogList={itemCatalogList || []}
          setUpdateModalState={setUpdateModalState}
          setInitialValues={setInitialValues}
          setDeleteModalState={setDeleteModalState}
        />
      ) : (
        ''
      )}

      <AddItemModal setAddModalState={setAddModalState} addModalState={addModalState} />
      <UpdateItemModal
        setModalState={setUpdateModalState}
        modalState={updateModalState}
        initialValues={initialValues}
      />
      <DeleteItemCatalog
        setModalState={setDeleteModalState}
        modalState={deleteModalState}
        initialValues={initialValues}
      />
    </div>
  );
};

const ItemCatalogEmptyState = ({ setAddModalState }) => {
  return (
    <div className="w-full border rounded-xl border-gray-200 bg-white p-6 flex flex-col items-center justify-center gap-3">
      <div
        className={`w-11 h-11 bg-gray-100 rounded-full border-[7px] border-gray-50 justify-center items-center inline-flex mx-auto`}
      >
        <CheckDone className="w-5 h-5 " />
      </div>
      <div className="flex flex-col justify-center gap-1">
        <HeadingH4 className="text-center">Your item catalog is empty</HeadingH4>
        <Paragraph className="text-center text-sm">
          Your item catalog includes every item you've listed or shipped.{' '}
          <span className="lg:block">
            Click the button below to start adding new items and streamline your shipping process.
          </span>
        </Paragraph>
      </div>
      <Button variant="link-secondary" onClick={() => setAddModalState(true)}>
        Add new item
      </Button>
    </div>
  );
};

const ItemCatalogTable = ({
  itemCatalogList,
  setUpdateModalState,
  setInitialValues,
  setDeleteModalState,
}: {
  itemCatalogList: ItemCatalogForm[];
  setUpdateModalState: (value: boolean) => void;
  setInitialValues: (value: any) => void;
  setDeleteModalState: (value: boolean) => void;
}) => {
  return (
    <>
      <div className="p-1 -mx-1 xl:overflow-hidden overflow-x-auto">
        <Table className="rounded-xl xl:overflow-hidden">
          <ItemTableHeader />
          <ItemsList
            itemCatalogList={itemCatalogList}
            openChangeModal={setUpdateModalState}
            openDeleteModal={setDeleteModalState}
            setInitialValues={setInitialValues}
          />
        </Table>
      </div>
    </>
  );
};
