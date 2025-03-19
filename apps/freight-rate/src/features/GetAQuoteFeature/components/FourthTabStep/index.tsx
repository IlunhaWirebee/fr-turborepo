import { Paragraph } from '@/components/Typography/Paragraph';
import { Field, FormikValues, useFormikContext } from 'formik';
import {
  QuotesBlockHeader,
  QuotesBlockMain,
  QuotesBlockSlot,
  QuotesGrid,
  QuotesGridContent,
} from '../../QuotesSlots';
import { QuoteDetails } from '../QuoteDetails';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { PricingNotes } from '../SecondTab/PricingNotes';
import { useWindowSize } from '@/hooks/useWindowEvents';
import { MaxLiabilityCoverage } from '../SecondTab/MaxLiabilityCoverage';
import { formatDeliveryDate } from '@/lib/helpers';
import { accessorialsList } from '@/constants/Accessorials';
import { ShipmentPayment } from './ShipmentPayment';
import { Amount } from '@/components/Shared/Amount';
import { DwollaNoAvailableModal } from '@/components/Dashboard/Payments/DwollaNoAvailableModal';

export function FourthTabStep({ setCurrentTabStep }) {
  const parentFormikContext = useFormikContext<{ values: FormikValues }>();

  return (
    <>
      <QuotesGrid>
        <QuotesGridContent className="flex flex-col gap-6">
          <Field name="paymentDetails" component={PaymentDetails} />
        </QuotesGridContent>
        <div className="relative h-full lg:row-auto row-start-1">
          <QuoteDetails
            setCurrentTabStep={setCurrentTabStep}
            values={parentFormikContext.values}
            showCarrierData
            showAddress1
            shopPickUpTime
          />
        </div>
      </QuotesGrid>
      <DwollaNoAvailableModal />
    </>
  );
}

const PaymentDetails = () => {
  const parentFormikContext: any = useFormikContext();
  const { windowSize } = useWindowSize();
  return (
    <>
      <QuotesBlockSlot>
        <QuotesBlockHeader className="flex justify-between sm:items-center flex-col sm:flex-row gap-2">
          <h2 className="text-lg text-gray-900 font-semibold">Total</h2>
          <div className="flex gap-2">
            <Paragraph className="text-gray-600 font-normal text-sm">
              Approximate delivery date:
            </Paragraph>
            <div className="text-gray-900 font-bold text-sm">
              {
                formatDeliveryDate(
                  parentFormikContext.values.carrierItem.transitTime,
                  new Date(parentFormikContext.values.pickUpDate),
                ).date
              }
            </div>
          </div>
        </QuotesBlockHeader>
        <QuotesBlockMain>
          <div className="grid sm:grid-cols-2 sm:gap-4 gap-6 w-full">
            <div className="grid gap-4">
              <CarrierLogo
                quoteRateData={parentFormikContext.values['carrierItem']}
                className="h-[50px] lg:h-[50px] lg:w-auto lg:max-w-[150px] mb-0"
              />
              <div>
                <PricingNotes
                  quoteRateData={parentFormikContext.values['carrierItem']}
                  windowSize={windowSize}
                  descriptionMaxLength={120}
                />
                <MaxLiabilityCoverage quoteRateData={parentFormikContext.values['carrierItem']} />
              </div>
            </div>
            <div className="sm:place-self-end">
              <PriceTotal quoteRateData={parentFormikContext.values['carrierItem']} />
            </div>
          </div>
        </QuotesBlockMain>
      </QuotesBlockSlot>

      <ShipmentPayment />
    </>
  );
};

const PriceTotal = ({ quoteRateData }) => {
  const accessorials = quoteRateData.priceAccessorials.map((taiAccessorial) => {
    const name = accessorialsList.find(
      (item) => item.code === taiAccessorial.accessorialCode,
    )?.name;
    return { ...taiAccessorial, name };
  });
  const sumOfAccessorials = accessorials.reduce((acc, priceAccessorial) => {
    return acc + priceAccessorial.accessorialPrice;
  }, 0);
  return (
    <div className="w-full lg:w-[300px]">
      <div className="grid grid-cols-2 text-sm gap-2">
        <div className="text-gray-400">Rate:</div>
        <div className="justify-self-end text-black font-semibold">
          <Amount
            amount={quoteRateData.priceLineHaul}
            paddingAfterSuffix
            className="tabular-nums tracking-tight"
          />
        </div>
        <div className="text-gray-400 whitespace-nowrap">Fuel Surcharge:</div>
        <div className="justify-self-end text-black font-semibold">
          <Amount
            amount={quoteRateData.priceFuelSurcharge}
            paddingAfterSuffix
            className="tabular-nums tracking-tight"
          />
        </div>
        <div className="text-gray-400 flex">Accessorials:</div>
        <div className="justify-self-end text-black font-semibold flex">
          <Amount
            amount={sumOfAccessorials}
            paddingAfterSuffix
            className="tabular-nums tracking-tight"
          />
        </div>
      </div>
      <div>
        <div className="w-full h-[1px] bg-gray-300 my-4"></div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-900">Total:</span>
          <span className="text-xl text-gray-900 font-bold">
            <Amount
              amount={quoteRateData.priceTotal}
              paddingAfterSuffix
              coinsClassName="tabular-nums tracking-tight"
            />
          </span>
        </div>
      </div>
    </div>
  );
};
