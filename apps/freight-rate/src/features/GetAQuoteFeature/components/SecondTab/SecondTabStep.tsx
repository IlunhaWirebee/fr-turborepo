import { CarrierItem, ShippingQuote } from '@/@types/TAI';
import { FormCheckboxSecondary } from '@/components/Shared/FormCheckboxSecondary';
import { Modal } from '@/components/Shared/Modal';
import { RadioBoxGroup } from '@/components/Shared/RadioBoxGroup';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/Shared/Tooltip';
import { TextRegular } from '@/components/Typography/TextRegular';
import { accessorialsList } from '@/constants/Accessorials';
import { useFilterQuotes } from '@/hooks/useFilterQuotes';
import { useTerminalInfo } from '@/hooks/useTerminalInfo';
import { useWindowSize } from '@/hooks/useWindowEvents';
import { formatDeliveryDate } from '@/lib/helpers';
import { FormikValues, useFormikContext } from 'formik';
import parse, { domToReact } from 'html-react-parser';
import { useState } from 'react';
import { QuoteDetails } from '../QuoteDetails';
import { User } from '@/@types/main';
import { Button } from '@/components/Shared/Button';
import { QuotesGrid } from '../../QuotesSlots';
import { ApiService } from '@/lib/services';
import { useRouter } from 'next/router';
import { useSetRecoilState } from 'recoil';
import { alertState } from '@/states';
import { CarrierLogo } from '@/components/Shared/CarrierLogo';
import { mutate, useSWRConfig } from 'swr';
import { PricingNotes } from './PricingNotes';
import { MaxLiabilityCoverage } from './MaxLiabilityCoverage';
import { getCarriersItems } from '@/hooks/useGetAQuoteFeature';
import { InfoCircle, Lightning, Marker, Plane } from '@/components/Shared/Icons';
import { Alert } from '@/components/Shared/Alert';
import { Amount } from '@/components/Shared/Amount';
import { QuotesResponseError } from '@/features/GetAQuoteFeature';
interface SecondTabStepProps {
  quotes: ShippingQuote[] | undefined;
  setCurrentTabStep: (step: number) => void;
  user: User | null;
  setQuotes: (quotes: ShippingQuote[]) => void;
  setQuotesLoading: (loading: boolean) => void;
  setQuotesResponseError: (params: QuotesResponseError) => void;
}

export function SecondTabStep({
  quotes,
  setCurrentTabStep,
  user,
  setQuotes,
  setQuotesLoading,
  setQuotesResponseError,
}: SecondTabStepProps) {
  const SEVENTEEN_MINUTES = 1020000;

  const { values, setFieldValue } = useFormikContext<{ values: FormikValues }>();
  const [isExpired, setIsExpired] = useState(false);
  setTimeout(() => setIsExpired(true), SEVENTEEN_MINUTES);

  const quotesWithCorrectAccessorialsSum = quotes?.filter((quote) => {
    const accessorialsSum = quote.priceAccessorials.reduce((acc, taiAccessorial) => {
      return acc + taiAccessorial.accessorialPrice;
    }, 0);
    return accessorialsSum >= 0;
  });

  const guaranteedQuotes =
    quotesWithCorrectAccessorialsSum &&
    quotesWithCorrectAccessorialsSum.filter((quotes) =>
      quotes.serviceLevel.toLowerCase().includes('guaranteed'),
    );

  const sortOptions = [
    { value: 'best-price', label: 'Best price' },
    { value: 'best-delivery-time', label: 'Best delivery time' },
  ];

  const { quotesList } = useFilterQuotes({
    values,
    quotes: quotesWithCorrectAccessorialsSum,
    guaranteedQuotes,
  });

  const {
    terminalInfo,
    terminalInfoVisibility,
    terminalInfoErrorState,
    setTerminalInfoVisibility,
    loadTerminalInfo,
  } = useTerminalInfo();

  return (
    <>
      <QuotesGrid>
        {isExpired ? (
          <ExpiredQuotesAlert
            setQuotesLoading={setQuotesLoading}
            setQuotes={setQuotes}
            values={values}
            setFieldValue={setFieldValue}
            setIsExpired={setIsExpired}
            setQuotesResponseError={setQuotesResponseError}
          />
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4  lg:row-auto row-start-2">
              <RadioBoxGroup
                radioValues={sortOptions}
                name={'sort-by'}
                className="max-w-[275px] "
              />
              <div className="max-w-[240px] w-full md:place-self-end">
                <FormCheckboxSecondary
                  name="filter-by-guaranteed"
                  label={`Guaranteed Only (${guaranteedQuotes?.length || 0})`}
                  checkedIconClass="text-freight-rate-primary-600 w-3 h-3"
                  variant={'secondary'}
                  labelClassName="text-gray-700 text-sm"
                  id="filter-by-guaranteed"
                />
              </div>
            </div>
            <div></div>
            <div>
              {quotesList &&
                quotesList.map((quoteRate, index) => {
                  return (
                    <CarrierListItem
                      quoteRateData={quoteRate}
                      key={index}
                      loadTerminalInfo={loadTerminalInfo}
                      user={user}
                      setCurrentTabStep={setCurrentTabStep}
                      values={values}
                      setFieldValue={setFieldValue}
                    />
                  );
                })}
            </div>
          </>
        )}

        <div className="relative h-full lg:row-auto row-start-1">
          <QuoteDetails setCurrentTabStep={setCurrentTabStep} values={values} />
        </div>
      </QuotesGrid>
      <TerminalInfoModal
        setTerminalInfoVisibility={setTerminalInfoVisibility}
        terminalInfo={terminalInfo}
        isError={terminalInfoErrorState}
        modalState={terminalInfoVisibility}
      />
    </>
  );
}

const CarrierListItem = ({
  quoteRateData,
  loadTerminalInfo,
  user,
  setCurrentTabStep,
  values,
  setFieldValue,
}: {
  quoteRateData: CarrierItem;
  loadTerminalInfo: (scac: string, serviceLevel: string) => void;
  user: User | null;
  setCurrentTabStep: (step: number) => void;
  values: any;
  setFieldValue: (name: string, value: string) => void;
}) => {
  const { windowSize } = useWindowSize();
  const router = useRouter();
  const setAlertState = useSetRecoilState(alertState);
  const { cache } = useSWRConfig();

  const accessorials = quoteRateData.priceAccessorials.map((taiAccessorial) => {
    const name = accessorialsList.find(
      (item) => item.code === taiAccessorial.accessorialCode,
    )?.name;
    return { ...taiAccessorial, name };
  });

  const sumOfAccessorials = accessorials.reduce((acc, priceAccessorial) => {
    return acc + priceAccessorial.accessorialPrice;
  }, 0);

  const saveQuote = async (
    values: any,
    lineItem: CarrierItem,
    withRedirect = true,
    setFieldValue: (name: string, value: any) => void,
  ) => {
    try {
      const body = {
        ...values,
        destinationPositionsLatitude: values.destinationPositions.lat,
        destinationPositionsLongitude: values.destinationPositions.lng,
        originPositionsLatitude: values.originPositions.lat,
        originPositionsLongitude: values.originPositions.lng,
        pickUpDate: new Date(values.pickUpDate),
        ...lineItem,
      };
      const { id } = await ApiService.post('/api/v2/post/saveQuote', body);
      setFieldValue('id', id);
      setFieldValue('carrierItem', lineItem);
      cache.delete('/api/v2/get/getQuotes');
      mutate('/api/v2/get/getQuotes');

      withRedirect && router.push('/dashboard/my-quotes');
    } catch (error) {
      console.error('Error while saving quote', error);
      setAlertState({ show: true, text: 'Error while saving quote' });
    }
  };
  const saveQuoteInLocalStorage = (values: any, lineItem: CarrierItem) => {
    const lineItems = values.lineItems.map((item) => {
      const { id, ...rest } = item;
      return {
        ...rest,
      };
    });
    const itemCatalog = values?.itemCatalog
      ? values.itemCatalog.map((item) => {
          const { id, ...rest } = item;
          return {
            ...rest,
          };
        })
      : [];

    const { id, ...quoteItem } = values;

    const body = {
      ...quoteItem,
      lineItems,
      itemCatalog,
      destinationPositionsLatitude: values.destinationPositions.lat,
      destinationPositionsLongitude: values.destinationPositions.lng,
      originPositionsLatitude: values.originPositions.lat,
      originPositionsLongitude: values.originPositions.lng,
      pickUpDate: new Date(values.pickUpDate),
      ...lineItem,
      createdAt: new Date(),
    };
    localStorage.setItem('quoteItem', JSON.stringify(body));
    router.push('/sign-up');
  };

  const bookQuote = (quoteRateData: CarrierItem, setCurrentTabStep: (value: number) => void) => {
    saveQuote(values, quoteRateData, false, setFieldValue);
    setFieldValue('shipmentDetails', {
      ...values.shipmentDetails,
      zipCodeFrom: values.originZip,
      stateFrom: values.originState,
      cityFrom: values.originCity,
      zipCodeTo: values.destinationZip,
      stateTo: values.destinationState,
      cityTo: values.destinationCity,
      latTo: values.destinationPositions.lat,
      lngTo: values.destinationPositions.lng,
      latFrom: values.originPositions.lat,
      lngFrom: values.originPositions.lng,
    });
    setCurrentTabStep(3);
    scrollTo(0, 0);
  };

  const deliveryDate = formatDeliveryDate(quoteRateData.transitTime, new Date(values.pickUpDate));
  return (
    <>
      <div className="border rounded-xl border-gray-300 bg-white shadow-sm mb-6 p-6 last:mb-0">
        <div className="flex sm:justify-between sm:items-center mb-3 flex-wrap gap-3 flex-col sm:flex-row">
          <h3 className="text-base leading-6 text-gray-900 font-semibold">
            {quoteRateData.carrierName}
          </h3>
          <div className="text-sm text-gray-600 ">
            Delivery date: <span className="font-bold text-gray-800">{deliveryDate.date}</span>
          </div>
        </div>
        <div className="grid xl:grid-cols-[1fr_1fr_240px] lg:grid-cols-[1fr_1fr_220px] gap-6">
          <div className="xl:w-[245px] flex flex-col justify-between">
            <CarrierLogo quoteRateData={quoteRateData} />
            <div>
              <div className="rounded-lg bg-gray-100 py-1 px-2.5 text-sm text-gray-600 w-fit mb-2">
                Est. Transit Time:{' '}
                {quoteRateData.transitTime === 0 ? (
                  <span className="font-bold text-gray-800">N/A</span>
                ) : quoteRateData.transitTime === 1 ? (
                  <span className="font-bold text-gray-800">1 day</span>
                ) : (
                  <span className="font-bold text-gray-800">{quoteRateData.transitTime} days</span>
                )}
              </div>

              {quoteRateData.serviceLevel && quoteRateData.serviceLevel != 'Normal' && (
                <div className="flex gap-2 items-center ">
                  {quoteRateData.serviceLevel != 'Priority' &&
                    quoteRateData.serviceLevel != 'Economy' && (
                      <Lightning className="text-freight-rate-primary-600 w-[18px] h-[18px] min-w-[18px] " />
                    )}
                  <div className="text-sm text-gray-600 font-normal">
                    {quoteRateData.serviceLevel}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div className="flex gap-2 mb-4">
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger
                    asChild
                    className="cursor-pointer"
                    onClick={() =>
                      loadTerminalInfo(quoteRateData.carrierSCAC, quoteRateData.serviceLevel)
                    }
                  >
                    <div className="rounded-xl bg-golden-100 flex items-center justify-center w-10 h-10">
                      <Marker className="text-freight-rate-primary-600 w-5 h-5" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className=" bg-gray-900 text-white">
                    <div className="max-w-[160px] bg-gray-900 text-white text-xs">
                      <div className="font-semibold">View Terminal Information</div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {quoteRateData.tsaCompliance && quoteRateData.tsaCompliance != 'Non-Compliant' && (
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild className="cursor-pointer">
                      <div className="rounded-xl bg-golden-100 flex items-center justify-center w-10 h-10">
                        <Plane className="text-freight-rate-primary-600 w-5 h-5" />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className=" bg-gray-900 text-white">
                      <div className="max-w-[160px] bg-gray-900 text-white text-xs">
                        <div className="font-semibold">TSA Compliant</div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>

            <div className="text-xs leading-[18px]">
              <PricingNotes quoteRateData={quoteRateData} windowSize={windowSize} />
              <MaxLiabilityCoverage quoteRateData={quoteRateData} />
            </div>
          </div>
          <div className="rounded-xl bg-gray-100 py-3 px-4 flex flex-col justify-between gap-5">
            <div className="grid grid-cols-2 text-sm gap-[2px]">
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
                {!!accessorials.length && (
                  <TooltipProvider delayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger asChild className="cursor-pointer">
                        <div>
                          {' '}
                          <InfoCircle className="w-5 h-5 pr-1.5 " />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent
                        side={
                          windowSize?.innerWidth && windowSize?.innerWidth < 1024
                            ? 'bottom'
                            : 'right'
                        }
                        className="bg-gray-900 text-white"
                      >
                        <div className="md:max-w-[615px] max-w-[80vw] bg-gray-900 text-white text-xs">
                          <div className="font-semibold mb-2">Accessorials information</div>
                          {accessorials.map((accessorial, index) => {
                            return (
                              <div className="flex mb-1 items-center gap-1" key={index}>
                                <TextRegular
                                  textContent={accessorial.name || accessorial.accessorialCode}
                                  variant={'white'}
                                  size={'xsmall'}
                                />
                                {'-'}
                                <Amount
                                  amount={accessorial.accessorialPrice}
                                  paddingAfterSuffix
                                  className="tabular-nums tracking-tight text-white text-xs leading-3 font-medium"
                                />
                              </div>
                            );
                          })}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                <Amount
                  amount={sumOfAccessorials}
                  paddingAfterSuffix
                  className="tabular-nums tracking-tight"
                />
              </div>
            </div>
            <div>
              <div className="w-full h-[1px] bg-gray-300"></div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Total:</span>
                <span className="text-xl text-gray-900 font-bold">
                  <Amount
                    amount={quoteRateData.priceTotal}
                    paddingAfterSuffix
                    coinsClassName="tabular-nums tracking-tight"
                  />
                </span>
              </div>

              {!user && (
                <Button
                  target="_blank"
                  variant="tertiary"
                  className="px-[14px] text-sm w-full"
                  onClick={() => saveQuoteInLocalStorage(values, quoteRateData)}
                >
                  Create Account to Book
                </Button>
              )}
              {user && (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={'tertiary-gray'}
                    className="px-[10px] text-sm w-full whitespace-nowrap"
                    type="button"
                    onClick={(e) => {
                      const target = e.target as HTMLButtonElement;
                      target.setAttribute('disabled', 'true');
                      saveQuote(values, quoteRateData, true, setFieldValue);
                    }}
                  >
                    Save quote
                  </Button>
                  <Button
                    variant="tertiary"
                    className="px-[14px] text-sm w-full"
                    type="button"
                    onClick={() => {
                      bookQuote(quoteRateData, setCurrentTabStep);
                    }}
                  >
                    Book
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const TerminalInfoModal = ({ terminalInfo, setTerminalInfoVisibility, isError, modalState }) => {
  return (
    <Modal
      onCloseModal={() => setTerminalInfoVisibility(false)}
      className="sm:w-[60vw] max-w-[1000px] w-[320px]"
      isLoading={!terminalInfo}
      isError={isError}
      modalState={modalState}
    >
      {terminalInfo &&
        parse(terminalInfo, {
          replace: (domNode: any) => {
            if (!domNode?.attribs) {
              return;
            }
            if (domNode.attribs?.class === 'modal-header') {
              const titleNode = domNode.children.filter((child) => {
                return child?.attribs && child?.attribs.class === 'modal-title';
              });

              return (
                <div className="text-2xl font-semibold mb-5 text-gray-900 text-center">
                  {domToReact(titleNode)}
                </div>
              );
            }
            if (domNode.attribs?.class === 'modal-body') {
              const row = domNode.children.filter((item) => item?.attribs)[0];
              const fullMessage = row.children.filter(
                (item) => item?.attribs && item.attribs.class === 'col-md-12',
              )[0];
              if (fullMessage) {
                return (
                  <div className="text-sm text-gray-600 text-center">
                    {domToReact(fullMessage.children)}
                  </div>
                );
              }
              return (
                <div className="grid md:grid-cols-2 gap-10 px-5 w-full">
                  {row.children
                    .filter((unfilteredRow) => unfilteredRow?.attribs)
                    .map((rowItem) => {
                      if (rowItem?.attribs.class === 'col-md-6') {
                        const contentColumn = rowItem.children;
                        return (
                          <div>
                            {contentColumn
                              .filter((unfilteredColumn) => unfilteredColumn?.attribs)
                              .map((contentColumnItem) => {
                                const isInfoNotAvailable = domToReact(contentColumnItem?.children)
                                  .toString()
                                  .includes('terminal information not available');
                                if (contentColumnItem?.name === 'h4') {
                                  return (
                                    <>
                                      {isInfoNotAvailable ? (
                                        <div className="text-sm text-gray-700 mb-1">
                                          {domToReact(contentColumnItem?.children)}
                                        </div>
                                      ) : (
                                        <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                          {domToReact(contentColumnItem?.children)}
                                        </h4>
                                      )}
                                    </>
                                  );
                                }
                                if (contentColumnItem?.name === 'div') {
                                  return (
                                    <div className="text-sm text-gray-700 grid grid-cols-2 mb-1">
                                      {domToReact(contentColumnItem?.children)}
                                    </div>
                                  );
                                }
                              })}
                          </div>
                        );
                      }
                    })}
                </div>
              );
            }
            if (domNode.attribs?.class === 'modal-footer') {
              return <></>;
            }
          },
        })}
    </Modal>
  );
};

const ExpiredQuotesAlert = ({
  setQuotes,
  setQuotesLoading,
  values,
  setFieldValue,
  setIsExpired,
  setQuotesResponseError,
}) => {
  const router = useRouter();

  const reRunRates = async () => {
    setQuotesLoading(true);
    getCarriersItems(
      values,
      values['originCountry'],
      values['destinationCountry'],
      setFieldValue,
      router,
    )
      .then((res) => {
        if (res?.error) {
          setQuotesResponseError({ state: true, type: res?.error });
          return;
        }
        setQuotes(res?.quotes);
        setQuotesLoading(false);
        setIsExpired(false);
      })
      .catch((err) => {
        console.error(err);
        setQuotesResponseError({ state: true, type: err });
      });
  };

  return (
    <div>
      <Alert
        variant={'error'}
        title="Your rates have expired"
        headingClassName="mb-1"
        text="Please re-run rates."
        className="mb-3 w-full p-4"
      >
        <Button variant={'tertiary'} className="mt-4" onClick={reRunRates}>
          Re-run rates
        </Button>
      </Alert>
    </div>
  );
};
