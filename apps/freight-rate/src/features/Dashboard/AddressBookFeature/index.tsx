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
import { Phone, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { BookOpen, Mail_01, Trash } from '@/components/Shared/Icons';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { AddAddressModal } from './AddAddressModal';
import { useGetAddressBook } from '@/hooks/useAddressBook';
import { AddressBook as AddressBookParams } from '@/@types/TAI';
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
import { Edit_01 } from '@/components/Shared/Icons/Edit_01';
import { UpdateAddressModal } from './UpdateAddressModal';
import { DeleteAddressModal } from './DeleteAddressModal';

export const AddressBookFeature = () => {
  return (
    <>
      <DashboardMainSectionSlot>
        <Sidebar />
        <AddressBook />
      </DashboardMainSectionSlot>
    </>
  );
};

const AddressBook = () => {
  const [addModalState, setAddModalState] = useState(false);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: ['places'],
  });
  return (
    <div className="flex-1">
      <DashboardHeaderMainSlot>
        <DashboardHeaderContentSlot>
          <DashboardHeaderLeftSlot>
            <HeadingH1 className="sm:text-3xl text-left">Address book</HeadingH1>
            <Paragraph>
              Your address book encompasses all the places you have sent shipments from or received
              them.
            </Paragraph>
          </DashboardHeaderLeftSlot>
          <Button
            variant={'tertiary-gray'}
            className="flex gap-2 items-center font-semibold min-w-[180px]"
            onClick={() => {
              setAddModalState(true);
            }}
          >
            <PlusIcon className="w-5 h-5" strokeWidth={2} /> <span>Add new address</span>
          </Button>
        </DashboardHeaderContentSlot>
      </DashboardHeaderMainSlot>
      <AddressBookScreen
        addModalState={addModalState}
        setAddModalState={setAddModalState}
        isMapLoaded={isLoaded}
      />
    </div>
  );
};

const AddressBookScreen = ({ setAddModalState, addModalState, isMapLoaded }) => {
  const { isLoading, addressBookList } = useGetAddressBook();
  const [updateModalState, setUpdateModalState] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState(false);
  const [initialValues, setInitialValues] = useState({});
  return (
    <div className="pt-12 grid gap-5">
      {isLoading && (
        <AddressBoolSkeleton
          items={addressBookList?.length ? addressBookList : Array.from(Array(2).keys())}
        />
      )}
      {!isLoading && !addressBookList?.length ? (
        <AddressBookEmptyState setAddModalState={setAddModalState} />
      ) : (
        ''
      )}
      {!isLoading && addressBookList?.length !== 0 ? (
        <AddressBookItems
          addressBookList={addressBookList}
          isMapLoaded={isMapLoaded}
          setUpdateModalState={setUpdateModalState}
          setInitialValues={setInitialValues}
          setDeleteModalState={setDeleteModalState}
        />
      ) : (
        ''
      )}

      <AddAddressModal setAddModalState={setAddModalState} addModalState={addModalState} />
      <UpdateAddressModal
        setUpdateModalState={setUpdateModalState}
        updateModalState={updateModalState}
        initialValues={initialValues}
      />
      <DeleteAddressModal
        setDeleteModalState={setDeleteModalState}
        deleteModalState={deleteModalState}
        initialValues={initialValues}
      />
    </div>
  );
};

const AddressBookEmptyState = ({ setAddModalState }) => {
  return (
    <div className="w-full border rounded-xl border-gray-200 bg-white p-6 flex flex-col items-center justify-center gap-3">
      <div
        className={`w-11 h-11 bg-gray-100 rounded-full border-[7px] border-gray-50 justify-center items-center inline-flex mx-auto`}
      >
        <BookOpen className="w-5 h-5 " />
      </div>
      <div className="flex flex-col justify-center gap-1">
        <HeadingH4 className="text-center">Your address book is blank</HeadingH4>
        <Paragraph className="text-center text-sm">
          Your address book includes every location you've shipped from or to.
        </Paragraph>
      </div>
      <Button variant="link-secondary" onClick={() => setAddModalState(true)}>
        Add new address
      </Button>
    </div>
  );
};

const AddressBookItems = ({
  addressBookList,
  isMapLoaded,
  setUpdateModalState,
  setInitialValues,
  setDeleteModalState,
}: {
  addressBookList: AddressBookParams[];
  isMapLoaded: boolean;
  setUpdateModalState: (value: boolean) => void;
  setInitialValues: (value: any) => void;
  setDeleteModalState: (value: boolean) => void;
}) => {
  return (
    <>
      {addressBookList.map((item, index) => {
        return (
          <div
            className="border rounded-xl border-gray-200 bg-white p-6 flex gap-6 w-full sm:flex-row flex-col"
            key={index}
          >
            {isMapLoaded ? (
              <GoogleMap
                zoom={10}
                center={{ lat: item.lat, lng: item.lng }}
                mapContainerClassName="w-full min-h-[140px] sm:max-w-[260px] max-w-full rounded-lg overflow-hidden address-book"
                options={{
                  disableDefaultUI: false,
                  zoomControl: true,
                  zoomControlOptions: {
                    position: google.maps.ControlPosition.RIGHT_TOP,
                  },
                  fullscreenControl: false,
                }}
                mapContainerStyle={{
                  WebkitBackfaceVisibility: 'hidden',
                  WebkitTransform: 'translate3d(0, 0, 0)',
                }}
              >
                <Marker position={{ lat: item.lat, lng: item.lng }} />
              </GoogleMap>
            ) : (
              <MapSkeleton />
            )}
            <div className="flex justify-between gap-5 w-full">
              <div className="flex flex-col gap-6">
                <div>
                  <HeadingH4>{item.companyName}</HeadingH4>
                  <Paragraph className="text-sm">
                    {item.address1} {item.city}, {item.state} {item.zipCode}
                  </Paragraph>
                  <Paragraph className="text-sm">{item?.address2}</Paragraph>
                </div>
                <div>
                  <HeadingH4 className="text-sm text-gray-700">
                    {item.firstName} {item.lastName}
                  </HeadingH4>
                  <div className="flex gap-2 text-gray-600 text-sm items-center">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{item.phone}</span>
                  </div>
                  <div className="flex gap-2 text-gray-600 text-sm items-center">
                    <Mail_01 className="w-4 h-4 text-gray-400" />
                    <span>{item.email}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none"
                  variant="secondary"
                  onClick={() => {
                    setDeleteModalState(true);
                    setInitialValues({
                      ...item,
                      cityStateZipCode: `${item.city}, ${item.state}, ${item.zipCode}`,
                    });
                  }}
                >
                  <Trash className="w-5 h-5 cursor-pointer text-gray-600" />
                </Button>
                <Button
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent  shadow-none"
                  variant="secondary"
                  onClick={() => {
                    setUpdateModalState(true);
                    setInitialValues({
                      ...item,
                      cityStateZipCode: `${item.city}, ${item.state}, ${item.zipCode}`,
                    });
                  }}
                >
                  <Edit_01 className="w-5 h-5 text-gray-600" />
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const AddressBoolSkeleton = ({ items }) => {
  return (
    <>
      {items.map((_, index) => {
        return (
          <div
            className="h-[190px] border rounded-xl border-gray-200 bg-white p-6 flex gap-6 w-full"
            key={index}
          >
            <MapSkeleton />
            <div className="flex justify-between gap-5 w-full">
              <div className="flex flex-col gap-6">
                <div className="w-[161px] h-12 bg-gray-200 animate-pulse rounded-lg"></div>
                <div className="w-[161px] h-12 bg-gray-200 animate-pulse rounded-lg"></div>
              </div>
              <div className="w-[84px] h-10 bg-gray-200 animate-pulse rounded-lg"></div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const MapSkeleton = () => {
  return <div className="w-[260px] h-full rounded-lg bg-gray-200 animate-pulse"></div>;
};
