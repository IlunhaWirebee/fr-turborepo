import { format } from 'date-fns';
import { ShipmentDetails, TaiInvoice } from '@/@types/Shipments';
import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';
import { packagingListForInLb } from '@/components/LineItems/Constants';

import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { ApiService } from '@/lib/services';
import { compareArrays, findDifferentValuesFromArrays } from '@/lib/helpers';
import { accessorialsList } from '@/constants/Accessorials';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { removeGTMFromTaiDateIfItExist } from '@/lib/helpers';
import { Download } from '@/components/Shared/Icons';

export const RenderInvoicePDF = ({ shipmentId, invoiceId, isCreatedFromTaiAfterSync }) => {
  const componentRef: any = useRef(null);
  const [data, setData] = useState<any>(null);

  const handlePrint = useReactToPrint({
    removeAfterPrint: true,
    documentTitle: `Invoice_${shipmentId}`,
  });

  async function printPdf() {
    const response = await ApiService.get(`/api/v2/get/invoices/${shipmentId}/${invoiceId}`);
    setData(response);
    await new Promise((resolve) => setTimeout(resolve, 500));
    handlePrint(null, () => componentRef.current);
  }

  return (
    <>
      <button
        onClick={printPdf}
        className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 p-0 bg-transparent border-transparent shadow-none rounded-[8px]"
      >
        <Download className="w-5 h-5 text-gray-600" />
      </button>

      <div className="hidden">
        <InvoicePDFMain
          invoiceInitialData={data?.invoiceData?.fullTaiInvoice}
          invoiceData={data?.invoiceData}
          shipmentData={data?.shipmentDetails}
          ref={componentRef}
          isCreatedFromTaiAfterSync={isCreatedFromTaiAfterSync}
        />
      </div>
    </>
  );
};

const InvoicePDFMain = React.forwardRef<
  HTMLDivElement,
  {
    invoiceInitialData: TaiInvoice;
    invoiceData: any;
    shipmentData: ShipmentDetails;
    isCreatedFromTaiAfterSync: boolean;
  }
>(({ invoiceInitialData, invoiceData, shipmentData, isCreatedFromTaiAfterSync }, ref) => {
  if (!invoiceInitialData || !shipmentData) {
    return null;
  }
  const firstStop = shipmentData.shipmentStops.find((stop) => stop.stopType === FIRST_PICKUP);
  const lastStop = shipmentData.shipmentStops.find((stop) => stop.stopType === LAST_DROP);

  const balanceDue = invoiceInitialData.totalAmount - invoiceInitialData.totalAmountApplied;

  const isShipmentAmountChanged =
    shipmentData.initialTaiShipmentJson.amount !== invoiceInitialData.totalAmount;

  const allowedTypesOfDocuments = ['BOL', 'POD'];

  const shipmentDocuments = shipmentData.shipmentsDocuments.filter((doc) =>
    allowedTypesOfDocuments.includes(doc.attachmentType),
  );

  return (
    <div id="Container" ref={ref}>
      <div id="Header">
        <div id="HeaderLeftBlock">
          <div id="Logo">
            <img
              src="/_next/static/media/FreightRate_logo_black.881ceea3.svg"
              alt=""
              data-mce-src="/_next/static/media/FreightRate_logo_black.881ceea3.svg"
            />
          </div>
          <div id="Title">
            <h1>INVOICE</h1>
          </div>
          <span className="ClearFloat">&nbsp;</span>
          <div className="BillingInfo">
            <div id="PayableTo">
              <strong>Payable To:</strong>
              <br />
              {invoiceInitialData.billingOrganization.name}
              <br />
              {invoiceInitialData.billingOrganization.address.streetAddress}
              <br />
              {invoiceInitialData.billingOrganization.address.city},{' '}
              {invoiceInitialData.billingOrganization.address.state}{' '}
              {invoiceInitialData.billingOrganization.address.zipCode}
              <br />
              Tel. {invoiceInitialData.billingOrganization.phone}
            </div>
            <div id="BillTo">
              <strong>Bill To:</strong>
              <br />
              {invoiceInitialData.payerOrganization.name}
              <br />
              {invoiceInitialData.payerOrganization.billToAddress.country}
            </div>
          </div>
        </div>
        <div id="Info">
          <table className="mce-item-table">
            <tbody>
              <tr>
                <th>Invoice #</th>
                <td
                  style={{ borderTop: '#c9c9c9 1px solid' }}
                  data-mce-style={{ borderTop: '#c9c9c9 1px solid' }}
                >
                  {invoiceInitialData.invoiceNumber}
                </td>
              </tr>
              <tr>
                <th>PO Number</th>
                <td>{shipmentData.customerPONumber}</td>
              </tr>
              <tr>
                <th>Invoice Date</th>
                <td>{format(new Date(invoiceInitialData.invoiceDate), 'MM/dd/yyyy')}</td>
              </tr>
              <tr>
                <th>Pro Number</th>
                <td></td>
              </tr>
              <tr>
                <th>Service Level</th>
                <td>{shipmentData.initialTaiShipmentJson.serviceLevel}</td>
              </tr>
              <tr>
                <th>Paid Date:</th>
                <td>
                  {invoiceData?.fullyPaidDate
                    ? format(new Date(invoiceData.fullyPaidDate), 'MM/dd/yyyy')
                    : ''}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <span className="ClearFloat">&nbsp;</span>
      </div>
      <div id="ShipmentDetails">
        <div id="Details">
          <strong>Shipment Details:</strong>
          <br />
          Shipment Date:{' '}
          {firstStop?.estimatedReadyDateTime
            ? format(new Date(firstStop.estimatedReadyDateTime), 'MM/dd/yyyy')
            : ''}
          <br />
          Customer: {invoiceInitialData.payerOrganization.name}
          <br />
          BOL Number: {shipmentData.shipmentId}
          <br />
          PO Reference: {shipmentData.customerPONumber}
          <br />
          Shipper Number: {shipmentData.shipperReferenceNumber}
          <br />
          Delivered:{' '}
          {lastStop && lastStop.actualArrivalDateTime
            ? format(
                new Date(removeGTMFromTaiDateIfItExist(lastStop.actualArrivalDateTime)),
                'MM/dd/yyy h:mm a',
              )
            : 'none'}
          <br />
          Delivery Signed By: {shipmentData.podSignedBy}
        </div>
        <div id="Origin">
          <strong>Shipment Origin:</strong>
          <br />
          {firstStop?.companyName}
          <br />
          {firstStop?.streetAddress} {firstStop?.streetAddressTwo}
          <br />
          {firstStop?.city}, {firstStop?.state} {firstStop?.zipCode}
          <br />
          Contact person: {firstStop?.contactName}
          <br />
          Phone: {firstStop?.phone}
        </div>
        <div id="Destination">
          <strong>Shipment Destination:</strong>
          <br />
          {lastStop?.companyName}
          <br />
          {lastStop?.streetAddress} {lastStop?.streetAddressTwo}
          <br />
          {lastStop?.city}, {lastStop?.state} {lastStop?.zipCode}
          <br />
          Contact person: {lastStop?.contactName}
          <br />
          Phone: {lastStop?.phone}
        </div>
      </div>
      {/* ****ADDITIONAL STOP INFORMATION**** --> <!-- [IF]([ADDITIONAL_STOPS]) --> */}
      <div id="AdditionalStops">
        <br />

        {/* <strong>Addtional Stop Details:</strong>
        <br /> */}
        {/* <table className="mce-item-table">
          <tbody>
            <tr>
              <th
                style={{ textAlign: 'center', width: '10%' }}
                data-mce-style={{ textAlign: 'center', width: '10%' }}
              >
                Type
              </th>
              <th
                style={{ textAlign: 'center', width: '20%' }}
                data-mce-style={{ textAlign: 'center', width: '20%' }}
              >
                Company Name
              </th>
              <th
                style={{ textAlign: 'center', width: '30%' }}
                data-mce-style={{ textAlign: 'center', width: '30%' }}
              >
                Address
              </th>
              <th
                style={{ textAlign: 'center', width: '20%' }}
                data-mce-style={{ textAlign: 'center', width: '20%' }}
              >
                Contact Name
              </th>
              <th
                style={{ textAlign: 'center', width: '20%' }}
                data-mce-style={{ textAlign: 'center', width: '20%' }}
              >
                Contact Information
              </th>
            </tr> */}
        {/* [EACH]([ADDITIONAL_STOPS]) */}
        {/* <tr>
              <td style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                [ADDITIONAL_STOPS.STOP_TYPE]
              </td>
              <td style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                [ADDITIONAL_STOPS.COMPANY_NAME]
              </td>
              <td>
                [ADDITIONAL_STOPS.ADDRESS.STREETADDRESS1] [ADDITIONAL_STOPS.ADDRESS.STREETADDRESS2]
                <br />
                [ADDITIONAL_STOPS.ADDRESS.CITY], [ADDITIONAL_STOPS.ADDRESS.STATE]
                <br />
                [ADDITIONAL_STOPS.ADDRESS.ZIPCODE]
              </td>
              <td style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                [ADDITIONAL_STOPS.CONTACT_NAME]
              </td>
              <td style={{ textAlign: 'left' }} data-mce-style={{ textAlign: 'left' }}>
                Phone: [ADDITIONAL_STOPS.PHONE]
                <br />
                E-mail:&nbsp;[ADDITIONAL_STOPS.EMAIL]
              </td>
            </tr> */}
        {/* [ENDEACH]END Additional Stops --><!-- [ENDIF] --> */}
        {/* </tbody>
        </table> */}
      </div>
      <div id="Commodity">
        <table className="mce-item-table">
          <tbody>
            <tr>
              <th
                style={{ textAlign: 'center', width: '12%' }}
                data-mce-style={{ textAlign: 'center', width: '12%' }}
              >
                Handling Units
              </th>
              <th
                style={{ textAlign: 'center', width: '12%' }}
                data-mce-style={{ textAlign: 'center', width: '12%' }}
              >
                Piece Count
              </th>
              <th
                style={{ textAlign: 'center', width: '46%' }}
                data-mce-style={{ textAlign: 'center', width: '46%' }}
              >
                Commodity Description
              </th>
              <th
                style={{ textAlign: 'center', width: '15%' }}
                data-mce-style={{ textAlign: 'center', width: '15%' }}
              >
                Class
              </th>
              <th
                style={{ textAlign: 'center', width: '15%' }}
                data-mce-style={{ textAlign: 'center', width: '15%' }}
              >
                Weight
              </th>
            </tr>
            {/* [EACH]([COMMODITY]) */}
            {shipmentData.itemCatalog.map((item) => {
              const packagingName = packagingListForInLb.find(
                (packagingItem) => packagingItem.value === item.packaging,
              )?.label;
              return (
                <tr key={`item_${item.id}`}>
                  <td style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                    {item.quantity} {packagingName?.includes('Pallet') ? 'Pallet' : packagingName}
                  </td>
                  <td style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                    {item.quantity}
                  </td>
                  <td>
                    {item.itemDescription} {item.length}x{item.width}x{item.height}{' '}
                    {shipmentData.dimensionUnits}
                  </td>
                  <td style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                    {item.freightClass}
                  </td>
                  <td style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                    {item.weight} {shipmentData.weightUnits}
                  </td>
                </tr>
              );
            })}

            {/* [ENDEACH] */}
            <tr>
              <th
                style={{ textAlign: 'center', width: '12%' }}
                data-mce-style={{ textAlign: 'center', width: '12%' }}
              >
                {shipmentData.itemCatalog.reduce((acc, item) => acc + item.quantity, 0)}
              </th>
              <th
                style={{ textAlign: 'center', width: '12%' }}
                data-mce-style={{ textAlign: 'center', width: '12%' }}
              >
                {shipmentData.itemCatalog.reduce((acc, item) => acc + item.quantity, 0)}
              </th>
              <th
                style={{ textAlign: 'center' }}
                colSpan={2}
                data-mce-style={{ textAlign: 'center' }}
              >
                TOTALS
              </th>
              <th
                style={{ textAlign: 'center', width: '15%' }}
                data-mce-style={{ textAlign: 'center', width: '15%' }}
              >
                {shipmentData.itemCatalog.reduce(
                  (acc, item) => (acc += item.weight * item.quantity),
                  0,
                )}{' '}
                {shipmentData.weightUnits}
              </th>
            </tr>
          </tbody>
        </table>
      </div>
      <br />
      {/* [IF]([INVOICE_NOTES]) */}
      {/* <div id="Notes">
        <strong>Notes: ***</strong>[INVOICE_NOTES]<strong>***</strong>
        <br />
        <br />
      </div> */}
      {/* [ENDIF] */}
      <div id="Summary">
        {!isCreatedFromTaiAfterSync && (
          <div id="Signature">
            <div id="ChangeManagement">
              <table
                style={{ width: '100%' }}
                data-mce-style={{ width: '100%' }}
                className="mce-item-table"
              >
                <thead>
                  <tr>
                    <th colSpan={2}>Shipment Data Audit</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={2}>
                      <small>
                        {' '}
                        This section compares user entered data at the time of booking to verified
                        data reported by the carrier at time of invoicing. No Change means that the
                        audited values have not been changed.{' '}
                      </small>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '10px' }} data-mce-style={{ paddingLeft: '10px' }}>
                      Pricing Changes:
                    </td>
                    <td style={{ paddingLeft: '10px' }}>
                      {isShipmentAmountChanged ? (
                        <>
                          <span style={{ display: 'block' }}>
                            User Generated Rate Quote: ${shipmentData.initialTaiShipmentJson.amount}
                          </span>
                          <span style={{ display: 'block' }}>
                            Carrier Verified Rate: ${invoiceInitialData.totalAmount}
                          </span>
                        </>
                      ) : (
                        <span style={{ color: 'green' }} data-mce-style={{ color: 'green' }}>
                          No changes
                        </span>
                      )}
                    </td>
                  </tr>
                  <AccessorialRow
                    shipmentData={shipmentData}
                    invoiceInitialData={invoiceInitialData}
                  />
                  {/* <WeightRow shipmentData={shipmentData} />
                <LocationsRow shipmentData={shipmentData} />
                <FreightClassRow shipmentData={shipmentData} /> */}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div id="Pricing">
          <table className="mce-item-table">
            <tbody>
              <tr>
                <th
                  style={{ textAlign: 'center', width: '100%' }}
                  colSpan={4}
                  data-mce-style={{ textAlign: 'center' }}
                >
                  Pricing
                </th>
              </tr>
              <tr>
                <th style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                  Detail
                </th>
                <th style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                  Quantity
                </th>
                <th style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                  Rate
                </th>
                <th style={{ textAlign: 'center' }} data-mce-style={{ textAlign: 'center' }}>
                  Total
                </th>
              </tr>
              {/* [EACH]([INVOICE_DETAIL]) */}
              {invoiceInitialData.lineItems.map((lineItem) => (
                <tr key={`item_${lineItem.description}`}>
                  <th style={{ maxWidth: '140px' }}>
                    <strong>{lineItem.description}</strong>
                  </th>
                  <td style={{ textAlign: 'right' }} data-mce-style={{ textAlign: 'right' }}>
                    {lineItem.quantity}
                  </td>
                  <td style={{ textAlign: 'right' }} data-mce-style={{ textAlign: 'right' }}>
                    ${lineItem.quantity === 1 ? lineItem.amount : lineItem.amount}
                  </td>
                  <td
                    style={{ textAlign: 'right', paddingRight: '10px' }}
                    data-mce-style={{ textAlign: 'right', paddingRight: '10px' }}
                  >
                    ${lineItem.amount}
                  </td>
                </tr>
              ))}
              {/* [ENDEACH] */}
              <tr>
                <th>
                  <strong>Total Due</strong>
                </th>
                <td
                  style={{ textAlign: 'right', paddingRight: '10px' }}
                  colSpan={3}
                  data-mce-style={{ textAlign: 'right', paddingRight: '10px' }}
                >
                  ${invoiceInitialData.totalAmount}
                </td>
              </tr>
              <tr>
                <th>
                  <strong>Amount Paid</strong>
                </th>
                <td
                  style={{ textAlign: 'right', color: 'red', paddingRight: '10px' }}
                  colSpan={3}
                  data-mce-style={{ textAlign: 'right', paddingRight: '10px' }}
                >
                  ${invoiceInitialData.totalAmountApplied}
                </td>
              </tr>
              <tr>
                <th>
                  <strong>Balance Due</strong>
                </th>
                <td
                  style={{ textAlign: 'right', paddingRight: '10px' }}
                  colSpan={3}
                  data-mce-style={{ textAlign: 'right', paddingRight: '10px' }}
                >
                  {balanceDue < 0
                    ? `-$${roundToTwoDigitsAfterComma(balanceDue)}`
                    : `$${roundToTwoDigitsAfterComma(balanceDue)}`}
                </td>
              </tr>
              {/* Add more rows as needed */}
            </tbody>
          </table>
          <br />

          <td colSpan={2}>Shipment Documents</td>
          <div style={{ marginTop: '6px' }}>
            {shipmentDocuments.map((doc) => (
              <div style={{ display: 'flex', gap: '10px', marginBottom: '6px' }}>
                <div>{doc.attachmentType}</div>
                <a href={doc.attachmentUrl} style={{ color: 'blue' }}>
                  {shipmentData.shipmentId} - {doc.attachmentType}_{shipmentData.shipmentId}.pdf
                </a>
              </div>
            ))}
          </div>
        </div>
        <div className="ClearFloat">&nbsp;</div>
      </div>
      <div id="Disclaimer">
        <div id="FinePrint">
          <p>Thank you for using Freight Rate.</p>
        </div>
      </div>
    </div>
  );
});

const FreightClassRow = ({ shipmentData }) => {
  const initialFreightClassArray = shipmentData.initialTaiShipmentJson.commodities.map(
    (item) => item.freightClass,
  );
  const finalFreightClassArray = shipmentData.itemCatalog.map((item) => item.freightClass);
  const compareFreightClasses = compareArrays(finalFreightClassArray, initialFreightClassArray);

  const avgInitialFreightClass =
    initialFreightClassArray.reduce((acc, item) => acc + Number(item), 0) /
    initialFreightClassArray.length;
  const avgFinalFreightClass =
    finalFreightClassArray.reduce((acc, item) => acc + Number(item), 0) /
    finalFreightClassArray.length;

  return (
    <tr>
      <td style={{ paddingLeft: '10px' }} data-mce-style={{ paddingLeft: '10px' }}>
        Freight Class Changes:
      </td>
      <td style={{ paddingLeft: '10px' }}>
        {!compareFreightClasses ? (
          <>
            <span style={{ display: 'block' }}>
              User entered Avg Class: {avgInitialFreightClass}
            </span>
            <span style={{ display: 'block' }}>
              Carrier Verified Avg Class: {avgFinalFreightClass}
            </span>
          </>
        ) : (
          <span style={{ color: 'green' }} data-mce-style={{ color: 'green' }}>
            No changes
          </span>
        )}
      </td>
    </tr>
  );
};
const AccessorialRow = ({ shipmentData, invoiceInitialData }) => {
  const initialAccessoialsCodesArray = shipmentData.initialTaiShipmentJson.accessorialCodes.map(
    (item) => item.code,
  );

  const finalAccessoialsCodesArray = invoiceInitialData.lineItems
    .filter((item) => 'accessorialCode' in item)
    .map((item) => item.accessorialCode);

  const compareAccessorialArrays = compareArrays(
    finalAccessoialsCodesArray,
    initialAccessoialsCodesArray,
  );

  const newAccessorialCodes = findDifferentValuesFromArrays(
    finalAccessoialsCodesArray,
    initialAccessoialsCodesArray,
  );
  return (
    <tr>
      <td style={{ paddingLeft: '10px' }} data-mce-style={{ paddingLeft: '10px' }}>
        Accessorial Changes:
      </td>
      <td style={{ paddingLeft: '10px' }}>
        {!compareAccessorialArrays ? (
          <>
            <span style={{ display: 'block' }}>
              Carrier Verified Accessorial{newAccessorialCodes.length === 1 ? '' : 's'} Added:{' '}
              {newAccessorialCodes.map((code, index) => {
                return (
                  <>
                    {index > 0 && ', '}
                    {accessorialsList.find((item) => item.code === code)?.name}
                  </>
                );
              })}
            </span>
          </>
        ) : (
          <span style={{ color: 'green' }} data-mce-style={{ color: 'green' }}>
            No changes
          </span>
        )}
      </td>
    </tr>
  );
};
const WeightRow = ({ shipmentData }) => {
  const initialWeight = shipmentData.initialTaiShipmentJson.commodities.reduce(
    (acc, item) => acc + item.weightTotal,
    0,
  );
  const currentWeight = shipmentData.itemCatalog.reduce(
    (acc, item) => acc + item.weight * item.quantity,
    0,
  );

  const compareWeight = initialWeight === currentWeight;
  return (
    <tr>
      <td style={{ paddingLeft: '10px' }} data-mce-style={{ paddingLeft: '10px' }}>
        Weight Changes:
      </td>
      <td style={{ paddingLeft: '10px' }}>
        {!compareWeight ? (
          <>
            <span style={{ display: 'block' }}>User Entered Weight: {initialWeight}</span>
            <span style={{ display: 'block' }}>Carrier Verified Weight: {currentWeight}</span>
          </>
        ) : (
          <span style={{ color: 'green' }} data-mce-style={{ color: 'green' }}>
            No changes
          </span>
        )}
      </td>
    </tr>
  );
};

const LocationsRow = ({ shipmentData }) => {
  const initialFirstStop = shipmentData.initialTaiShipmentJson.stops.find(
    (stop) => stop.stopType === FIRST_PICKUP,
  );
  const initialLastStop = shipmentData.initialTaiShipmentJson.stops.find(
    (stop) => stop.stopType === LAST_DROP,
  );

  const currentFirstStop = shipmentData.shipmentStops.find(
    (stop) => stop.stopType === FIRST_PICKUP,
  );
  const currentLastStop = shipmentData.shipmentStops.find((stop) => stop.stopType === LAST_DROP);

  const compareFirstStopZips = initialFirstStop.zipCode === currentFirstStop.zipCode;
  const compareLastStop = initialLastStop.zipCode === currentLastStop.zipCode;

  return (
    <tr>
      <td style={{ paddingLeft: '10px' }} data-mce-style={{ paddingLeft: '10px' }}>
        Shipping Location Changes:
      </td>
      <td style={{ paddingLeft: '10px' }}>
        {!compareFirstStopZips && (
          <>
            <span style={{ display: 'block' }}>
              User Entered Pickup Zip: {initialFirstStop.zipCode}
            </span>
            <span style={{ display: 'block' }}>
              Carrier Verified Zip: {currentFirstStop.zipCode}
            </span>
          </>
        )}
        {!compareLastStop && (
          <>
            <span style={{ display: 'block' }}>
              User Entered Drop-off Zip: {initialLastStop.zipCode}
            </span>
            <span style={{ display: 'block' }}>
              Carrier Verified Zip: {currentLastStop.zipCode}
            </span>
          </>
        )}
        {compareLastStop && compareFirstStopZips && (
          <span style={{ color: 'green' }} data-mce-style={{ color: 'green' }}>
            No changes
          </span>
        )}
      </td>
    </tr>
  );
};
