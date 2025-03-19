import {
  cmKgFormWeightUnitsValue,
  inLbFormWeightUnitsValue,
} from '@/components/LineItems/Constants';
import { HorizontalLine } from '@/components/Shared/HorizontalLine';
import { HeadingSmall } from '@/components/Typography/HeadingSmall';
import { TextRegular } from '@/components/Typography/TextRegular';
import { getPackagingNames } from '@/hooks/usePackagingChange';
import { getPackagingName } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import { Fragment, ReactNode } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/Shared/Accordion';

export const ShipmentLineItems = ({
  lineItems,
  dimensionUnits,
  weightUnits,
  stackable,
  shipmentType,
}) => {
  const units = weightUnits === 'lbs' ? inLbFormWeightUnitsValue : cmKgFormWeightUnitsValue;
  return (
    <>
      <Accordion type="multiple" defaultValue={['item-1']}>
        {lineItems &&
          lineItems.map((lineItem, index) => {
            const packagingName =
              lineItem.packaging === '120'
                ? 'Pallet'
                : getPackagingName(lineItem['packaging'], units);
            const { selectedPackagingNameInPlural, selectedPackagingNameInSingular } =
              getPackagingNames(lineItems, index);
            return (
              <Fragment key={index}>
                {!index && <HorizontalLine />}

                <AccordionItem
                  value={`item-${index + 1}`}
                  key={index}
                  className="py-4 data-[state=open]:pb-0 last:border-none"
                >
                  <AccordionTrigger className="p-0">
                    <HeadingSmall textContent={`Item ${index + 1}`}></HeadingSmall>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2" childrenClassName="last:pb-0">
                    <FlexWrapper>
                      <TextRegular
                        textContent="Item description:"
                        variant={'gray'}
                        size={'small'}
                      />
                      <TextRegular textContent={lineItem['itemDescription']} size={'small'} />
                    </FlexWrapper>

                    <FlexWrapper>
                      <TextRegular textContent="Packing:" variant={'gray'} size={'small'} />
                      <TextRegular textContent={packagingName || ''} size={'small'} />
                    </FlexWrapper>
                    {shipmentType === 'LTL' && (
                      <FlexWrapper>
                        <TextRegular
                          textContent={`Dimension (LxWxH), ${dimensionUnits}:`}
                          variant={'gray'}
                          size={'small'}
                        />
                        <TextRegular
                          textContent={
                            weightUnits === 'lbs'
                              ? `(${lineItem['length']}”x ${lineItem['width']}”x ${lineItem['height']}”)`
                              : `(${lineItem['length']}x ${lineItem['width']}x ${lineItem['height']}) cm`
                          }
                          size={'small'}
                        />
                      </FlexWrapper>
                    )}

                    <FlexWrapper>
                      <TextRegular
                        textContent={`Weight of 1 ${selectedPackagingNameInSingular}, ${
                          units === inLbFormWeightUnitsValue ? 'lb' : 'kg'
                        }:`}
                        variant={'gray'}
                        size={'small'}
                      />
                      <TextRegular textContent={lineItem['weight']} size={'small'} />
                    </FlexWrapper>
                    <FlexWrapper>
                      <TextRegular
                        textContent={`Quantity of ${selectedPackagingNameInPlural}:`}
                        variant={'gray'}
                        size={'small'}
                      />
                      <TextRegular textContent={lineItem['quantity']} size={'small'} />
                    </FlexWrapper>
                    {shipmentType === 'LTL' && (
                      <FlexWrapper>
                        <TextRegular textContent="Freight class:" variant={'gray'} size={'small'} />
                        <TextRegular textContent={lineItem['freightClass']} size={'small'} />
                      </FlexWrapper>
                    )}
                    <FlexWrapper>
                      <TextRegular
                        textContent="Hazardous materials:"
                        variant={'gray'}
                        size={'small'}
                      />
                      <TextRegular
                        textContent={lineItem['hazardousMaterials'] ? 'Yes' : 'No'}
                        size={'small'}
                      />
                    </FlexWrapper>
                    {lineItem['hazardousMaterials'] && !!lineItem['UNNumber'] && (
                      <>
                        <FlexWrapper>
                          <TextRegular textContent="UN Number:" variant={'gray'} size={'small'} />
                          <TextRegular textContent={lineItem['UNNumber']} size={'small'} />
                        </FlexWrapper>
                      </>
                    )}
                    <FlexWrapper>
                      <TextRegular textContent="Stackable:" variant={'gray'} size={'small'} />
                      <TextRegular textContent={stackable ? 'Yes' : 'No'} size={'small'} />
                    </FlexWrapper>
                    {!!lineItem['nmfc'] && (
                      <FlexWrapper>
                        <TextRegular textContent="NMFC:" variant={'gray'} size={'small'} />
                        <TextRegular textContent={lineItem['nmfc']} size={'small'} />
                      </FlexWrapper>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Fragment>
            );
          })}
      </Accordion>
    </>
  );
};

const FlexWrapper = ({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) => {
  return (
    <div
      id={id}
      className={cn('flex justify-between items-center gap-1 mb-2 sm:flex-wrap', className)}
    >
      {children}
    </div>
  );
};
