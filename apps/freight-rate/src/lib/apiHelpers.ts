import { Auth0_TokenUserData } from '@/@types/main';
import { sendEmailHelpers } from './sendEmail/sendEmailHelpers';
import Stripe from 'stripe';
import { format } from 'date-fns';
import { logger } from './services/logsApiProvider';
import { capitalizeFirstLetter } from './helpers';
import { StripePaymentTypes } from '@/@types/Payments';

export const apiHelpers = () => {
  const sendStripePaymentEmail = async (
    userData: Auth0_TokenUserData,
    chargeData: Stripe.Charge,
    customerInfo: Stripe.Customer,
    shipmentId: number,
    paymentMethod: StripePaymentTypes,
  ) => {
    const { sendPaymentEmailToAdmins } = sendEmailHelpers();

    const description = `
    --- General ---
    <br>
    Merchant: Soteria Logistics LLC
    <br>
    Payment Gateway: Stripe JS
    <br>
    Date/Time: ${format(new Date(chargeData.created * 1000), 'MM-dd-yyyy, h:mm a')}
    <br>
    Shipment: <a target="_blank" href="${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL !== 'https://freightrate.com'
        ? 'https://www.taibeta.net'
        : 'https://soterialogistics.taicloud.net/'
    }/BackOffice/ShipmentDomestic#/Details/${shipmentId}/">${shipmentId}</a>
    <br>
    Amount: <a target="_blank" href="${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL !== 'https://freightrate.com'
        ? 'https://dashboard.stripe.com/test/payments'
        : 'https://dashboard.stripe.com/payments'
    }/${chargeData.payment_intent}/">$${chargeData.amount / 100}</a>
    <br>

    Payment Method: ${
      paymentMethod === StripePaymentTypes.CARD
        ? `${chargeData?.payment_method_details?.card?.brand} ending in ${chargeData?.payment_method_details?.card?.last4} `
        : `Stripe ACH`
    }
    <br>
    Transaction ID: ${chargeData.id}
    <br>
    Payment Intent ID: ${chargeData.payment_intent}
    <br>
    Payment status: ${
      paymentMethod === StripePaymentTypes.CARD
        ? capitalizeFirstLetter(chargeData.status)
        : `<strong>${capitalizeFirstLetter(chargeData.status)}</strong>`
    }
    <br>
    <br>
    --- Stripe Customer ---
    <br>
    Customer Stripe ID: ${chargeData.customer}
    <br>
    Customer Tai ID: ${userData.customerId}
    <br>
    Name: ${customerInfo.name}
    <br>
    ${
      customerInfo?.address?.line1
        ? ` Address: ${customerInfo?.address?.line1}, ${customerInfo?.address?.city}, ${customerInfo?.address?.state} ${customerInfo?.address?.postal_code}, ${customerInfo?.address?.country}  <br>`
        : ''
    } 
   ${customerInfo?.phone ? `Phone: ${customerInfo?.phone} <br>` : ''}
    E-Mail: ${customerInfo?.email}`;

    try {
      await sendPaymentEmailToAdmins(description);
    } catch (error: any) {
      logger.error('Send payment email to admins error', error);
    }
  };

  return {
    sendStripePaymentEmail,
  };
};
