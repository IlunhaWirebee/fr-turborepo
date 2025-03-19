import { Button } from '@/components/Shared/Button';
import { QuotesResponse } from '@/@types/Quotes';
import { format } from 'date-fns';
import { inLbFormWeightUnitsValue } from '@/components/LineItems/Constants';
import { getPackagingName } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/router';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { Table } from '@/components/Shared/Table';
import { Amount } from '@/components/Shared/Amount';
import { Trash } from '@/components/Shared/Icons';

export const QuotesList = ({
  quotesList,
  isExpired,
  setDeleteModalState,
  setInitialValues,
}: {
  quotesList: QuotesResponse[];
  isExpired?: boolean;
  setInitialValues: (value: any) => void;
  setDeleteModalState: (value: boolean) => void;
}) => {
  return (
    <>
      {quotesList.map((row, index) => {
        return (
          <Table.Row
            key={index}
            className="odd:bg-gray-50 last:rounded-b-[13px] grid grid-cols-[100px_100px_175px_175px_94px_80px_101px_60px_50px]"
          >
            <Table.Cell className="w-full min-w-[100px] flex items-center justify-start px-3">
              <div>
                <div className="text-sm text-gray-600 font-normal">{row.shipmentType}</div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[100px] flex justify-center flex-col px-1">
              <div
                className={cn('text-sm text-gray-900 font-medium', isExpired && 'text-error-600')}
              >
                {format(new Date(row.pickUpDate), 'MMM d, yyyy')}
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[175px] flex justify-center flex-col px-1">
              <div>
                <div className="text-sm text-gray-900 font-medium">{row.origin}</div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[175px] flex justify-center flex-col px-1">
              <div>
                <div className="text-sm text-gray-900 font-medium">{row.destination}</div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[78px] flex justify-center flex-col px-2">
              <ItemsInfo itemsInfo={row.itemCatalog} units={row.units} />
            </Table.Cell>
            <Table.Cell className="w-full min-w-[80px] flex justify-center flex-col px-1 py-1">
              <div className="flex items-center">
                <div>
                  <CarrierLogo
                    quoteRateData={row.rateQuotes[0]}
                    className="lg:w-auto lg:h-auto mb-0 max-w-[90%] max-h-10 min-h-[46px]"
                  />
                </div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[101px] flex justify-center flex-col px-2">
              <div className="flex items-center">
                <div className="text-sm text-gray-900 font-medium">
                  <Amount
                    amount={row.rateQuotes[0].priceTotal}
                    paddingAfterSuffix
                    coinsClassName="tabular-nums tracking-tight"
                    bodyClassName="whitespace-nowrap"
                  />
                </div>
              </div>
            </Table.Cell>
            <Table.Cell className="w-full min-w-[60px] flex justify-center flex-col px-0">
              <QuoteActionButton quoteAction={isExpired ? 'expired' : 'book'} quote={row} />
            </Table.Cell>
            <Table.Cell className="w-[50px] min-w-[50px] flex justify-center items-center gap-1  px-2">
              <>
                <Button
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none"
                  variant="secondary"
                  onClick={() => {
                    setDeleteModalState(true);
                    setInitialValues(row);
                  }}
                >
                  <Trash className="w-5 h-5 text-gray-600" />
                </Button>
              </>
            </Table.Cell>
          </Table.Row>
        );
      })}
    </>
  );
};

const ItemsInfo = ({
  itemsInfo,
  units,
}: {
  itemsInfo: Array<{
    packaging: string;
    quantity: number;
    weight: number;
  }>;
  units: string;
}) => {
  function getItemsPackaging(itemsInfo, units) {
    const isPackagingTheSameForAllItems = itemsInfo.every(
      (item) => item.packaging === itemsInfo[0].packaging,
    );
    if (isPackagingTheSameForAllItems && itemsInfo[0].packaging === '120') {
      return 'Pallet';
    }
    if (isPackagingTheSameForAllItems) {
      return getPackagingName(itemsInfo[0].packaging, units);
    }
    return 'Packaging';
  }

  const packagingName = getItemsPackaging(itemsInfo, units);
  const totalWeight = itemsInfo.reduce((acc, item) => acc + item.weight * item.quantity, 0);
  const totalQuantity = itemsInfo.reduce((acc, item) => acc + item.quantity, 0);
  const unitsValue = units === inLbFormWeightUnitsValue ? 'lb' : 'kg';

  return (
    <div>
      <div className="text-sm text-gray-900 font-medium whitespace-nowrap">
        {totalQuantity} x {packagingName}
      </div>
      <div className="text-sm text-gray-600 font-normal">
        {new Intl.NumberFormat('en-US').format(totalWeight)}
        {unitsValue}
      </div>
    </div>
  );
};

export const QuoteActionButton = ({ quoteAction, quote }) => {
  const router = useRouter();

  function quoteActionHandler() {
    router.push(
      {
        pathname: '/get-a-quote',
        query: {
          quoteAction: quoteAction,
          quoteId: quote.id,
          origin: quote.origin,
          originZip: quote.originZip,
          originCity: quote.originCity,
          originState: quote.originState,
          destination: quote.destination,
          destinationZip: quote.destinationZip,
          destinationCity: quote.destinationCity,
          destinationState: quote.destinationState,
        },
      },
      undefined,
      { shallow: false },
    );
  }

  return (
    <Button
      className="flex gap-2 px-[14px] py-2 font-semibold"
      variant="tertiary-brown"
      onClick={quoteActionHandler}
    >
      {quoteAction === 'book' && 'Book'}
      {quoteAction === 'expired' && 'Book'}
    </Button>
  );
};
