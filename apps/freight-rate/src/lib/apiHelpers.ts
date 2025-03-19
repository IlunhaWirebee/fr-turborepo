import axios, { AxiosResponse } from 'axios';
import { CreateAndLinkTaiAccountsBody, InitAccountInWireBeeBody } from '@/@types/TAI';
import jwksRsa from 'jwks-rsa';
import verify from 'jsonwebtoken/verify';
import { Auth0_TokenUserData } from '@/@types/main';
import { sendEmailHelpers } from './sendEmail/sendEmailHelpers';
import Stripe from 'stripe';
import { format } from 'date-fns';
import { logger } from './services/logsApiProvider';
import { capitalizeFirstLetter } from './helpers';
import { StripePaymentTypes } from '@/@types/Payments';

export const apiHelpers = () => {
  const initAccountInWireBee = async (
    body: InitAccountInWireBeeBody,
  ): Promise<AxiosResponse<{ contactId: string }>> => {
    return await axios.post(
      `${process.env.NEXT_PUBLIC_WIREBEE_API_ENDPOINT_URL}/crm/fr/init`,
      body,
      {
        headers: { 'x-api-key': process.env.NEXT_PRIVATE_WEBHOOKS_API_KEY },
      },
    );
  };

  const createAccountsInTaiAndWireBee = async (
    body: CreateAndLinkTaiAccountsBody,
  ): Promise<void> => {
    return await axios.post(
      `${process.env.NEXT_PUBLIC_WIREBEE_API_ENDPOINT_URL}/crm/fr/activate`,
      body,
      {
        headers: { 'x-api-key': process.env.NEXT_PRIVATE_WEBHOOKS_API_KEY },
      },
    );
  };
  const checkIfAccountCreatedAndGetTaiIds = async (
    hubspotCompanyId: string,
  ): Promise<{ isValid: boolean; taiCustomerId: string; taiStaffId: string }> => {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_WIREBEE_API_ENDPOINT_URL}/crm/fr/check/${hubspotCompanyId}`,
      {
        headers: { 'x-api-key': process.env.NEXT_PRIVATE_WEBHOOKS_API_KEY },
      },
    );
    const { isValid, taiCustomerId, taiStaffId } = response.data;
    return { isValid, taiCustomerId, taiStaffId };
  };
  const authMiddleware = async (req, res): Promise<Auth0_TokenUserData> => {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new Error('Unauthorized');
    }

    const client = jwksRsa({
      jwksUri: `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/.well-known/jwks.json`,
      requestHeaders: {}, // Optional
      timeout: 30000, // Defaults to 30s
    });

    const keys = await client.getSigningKeys();
    const signingKey: any = keys.find((key) => key.alg === 'RS256');
    const { publicKey } = signingKey;
    try {
      const decoded = verify(token, publicKey, {
        // Use publicKey here
        algorithms: ['RS256'],
      });
      return decoded as Auth0_TokenUserData;
    } catch (error: any) {
      logger.warn('Unauthorized', error);
      throw new Error('unauthorized');
    }
  };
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
  const sendDwollaPaymentEmail = async (
    userData: Auth0_TokenUserData,
    transactionData: any,
    shipmentId: number,
  ) => {
    const { sendPaymentEmailToAdmins } = sendEmailHelpers();

    const description = `
    --- General ---
    <br>
    Merchant: Soteria Logistics LLC
    <br>
    Payment Gateway: Dwolla
    <br>
    Date/Time: ${format(new Date(transactionData.createdAt * 1000), 'MM-dd-yyyy, h:mm a')}
    <br>
    Shipment: <a target="_blank" href="${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL !== 'https://freightrate.com'
        ? 'https://www.taibeta.net'
        : 'https://soterialogistics.taicloud.net/'
    }/BackOffice/ShipmentDomestic#/Details/${shipmentId}/">${shipmentId}</a>
    <br>
    Amount: $${transactionData.totalAmount}
    <br>
    Founding source id: ${transactionData.dwollaFoundingSourceId}
    <br>
    Transaction ID: ${transactionData.transactionId}
    <br>
    <br>
    --- Dwolla Customer ---
    <br>
    Customer Dwolla ID: ${transactionData.dwollaCustomerId}
    <br>
    Customer Tai ID: ${userData.customerId}
    <br>
    Name: ${userData.firstName} ${userData.lastName}
    <br>
    E-Mail: ${userData.email}
    <br>
    Payment status: ${capitalizeFirstLetter(transactionData.status)}`;

    try {
      await sendPaymentEmailToAdmins(description);
    } catch (error: any) {
      logger.error('Send payment email to admins error', error);
    }
  };

  return {
    createAccountsInTaiAndWireBee,
    initAccountInWireBee,
    checkIfAccountCreatedAndGetTaiIds,
    authMiddleware,
    sendStripePaymentEmail,
    sendDwollaPaymentEmail,
  };
};
