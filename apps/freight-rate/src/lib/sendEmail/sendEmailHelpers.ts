import sendgrid from '@sendgrid/mail';
import { htmlEmailTemplate } from './emailTemplate';
import { createStaffEmailTemplate } from './createStaffEmailTemplate';
import { resetPasswordHtmlEmailTemplate } from './resetPasswordEmailTemplate';
import { contactFormTemplate } from './contactFormTemplate';
import { ContactUsFormData } from '@/@types/Contact';
import { shipmentCancellationEmailTemplate } from './shipmentCancellationEmailTemplate';
import {
  extraChargeEmailTemplate,
  extraChargeForNetShipmentsEmailTemplate,
} from './extraChargeEmailTemplate';
import { ExtraChargeEmailBody } from '@/@types/EmailTemplates';
import { warningEmailTemplate } from './warningEmailTemplate';
import { paymentEmailTemplate } from './paymentEmailTemplate';
import { createStaffedCustomerEmailTemplate } from '@/lib/sendEmail/createStaffedCustomerEmailTemplate';

sendgrid.setApiKey(process.env.NEXT_AUTH_SENDGRID_API_KEY || '');

export function sendEmailHelpers() {
  const fromEmail = process.env.NEXT_PRIVATE_SENDGRID_FROM_EMAIL || '';
  const additionalChargeFromEmail =
    process.env.NEXT_PRIVATE_SENDGRID_ADDITIONAL_CHARGE_FROM_EMAIL || '';
  const sendEmailVerification = async (email: string, confirmEmailLink: string) => {
    const response = await sendgrid.send({
      to: email,
      from: fromEmail,
      subject: `Confirm email`,
      html: htmlEmailTemplate(confirmEmailLink),
    });
    return response;
  };
  const sendStaffEmailVerification = async (
    email: string,
    confirmEmailLink: string,
    password: string,
    companyName: string,
  ) => {
    const response = await sendgrid.send({
      to: email,
      from: fromEmail,
      subject: `Confirm email`,
      html: createStaffEmailTemplate(confirmEmailLink, email, password, companyName),
    });
    return response;
  };
  const sendStaffedCustomerEmailVerification = async (
    email: string,
    password: string,
    confirmEmailLink: string,
  ) => {
    const response = await sendgrid.send({
      to: email,
      from: fromEmail,
      subject: `Welcome to FreightRate`,
      html: createStaffedCustomerEmailTemplate(confirmEmailLink, email, password),
    });
    return response;
  };
  const sendContactForm = async (email: string, contactFormData: ContactUsFormData) => {
    const response = await sendgrid.send({
      to: email,
      from: fromEmail,
      subject: `Freight quote contact form`,
      html: contactFormTemplate(contactFormData),
    });
    return response;
  };
  const sendResetPasswordEmail = async (email: string, link: string) => {
    const response = await sendgrid.send({
      to: email,
      from: fromEmail,
      subject: `Reset password`,
      html: resetPasswordHtmlEmailTemplate(link),
    });
    return response;
  };
  const sendShipmentCancellationEmail = async (
    email: string,
    shipmentId: number,
    reason: string,
  ) => {
    const backOfficeAdminEmailsString = process.env.NEXT_PRIVATE_BACKOFFICE_EMAILS || '';
    const emails =
      backOfficeAdminEmailsString.split(',').length > 0
        ? backOfficeAdminEmailsString.split(',')
        : backOfficeAdminEmailsString;
    const response = await sendgrid.send({
      to: emails,
      from: fromEmail,
      subject: `Shipment ${shipmentId} cancellation request`,
      html: shipmentCancellationEmailTemplate(email, shipmentId, reason),
    });
    return response;
  };

  const sendExtraChargeEmail = async (body: ExtraChargeEmailBody) => {
    const response = await sendgrid.send({
      to: body.email,
      from: additionalChargeFromEmail,
      subject: `Action Required: Additional Charge for Shipment ${body.shipmentId}`,
      html: extraChargeEmailTemplate(body),
    });
    return response;
  };
  const sendExtraChargeEmailForNetPaidShipments = async (body: ExtraChargeEmailBody) => {
    const response = await sendgrid.send({
      to: body.email,
      from: additionalChargeFromEmail,
      subject: `Action Required: Additional Charge for Shipment ${body.shipmentId}`,
      html: extraChargeForNetShipmentsEmailTemplate(body),
    });
    return response;
  };
  const sendWarningEmailToAdmins = async (description: string) => {
    const backOfficeAdminEmailsString = process.env.NEXT_PRIVATE_BACKOFFICE_EMAILS || '';
    const emails =
      backOfficeAdminEmailsString.split(',').length > 0
        ? backOfficeAdminEmailsString.split(',')
        : backOfficeAdminEmailsString;
    const response = await sendgrid.send({
      to: emails,
      from: fromEmail,
      subject: `Freight Rate Error Notification`,
      html: warningEmailTemplate(description),
    });
    return response;
  };
  const sendWarningEmail = async (description: string, emailsToSent: string) => {
    const emails = emailsToSent.split(',').length > 0 ? emailsToSent.split(',') : emailsToSent;
    const response = await sendgrid.send({
      to: emails,
      from: fromEmail,
      subject: `Freight Rate Error Notification`,
      html: warningEmailTemplate(description),
    });
    return response;
  };
  const sendEmailToAdmins = async (description: string, subject: string) => {
    const backOfficeAdminEmailsString = process.env.NEXT_PRIVATE_BACKOFFICE_EMAILS || '';
    const emails =
      backOfficeAdminEmailsString.split(',').length > 0
        ? backOfficeAdminEmailsString.split(',')
        : backOfficeAdminEmailsString;
    const response = await sendgrid.send({
      to: emails,
      from: fromEmail,
      subject,
      html: paymentEmailTemplate(description, subject),
    });
    return response;
  };

  return {
    sendEmailVerification,
    sendContactForm,
    sendResetPasswordEmail,
    sendStaffEmailVerification,
    sendShipmentCancellationEmail,
    sendExtraChargeEmail,
    sendWarningEmailToAdmins,
    sendWarningEmail,
    sendEmailToAdmins,
    sendStaffedCustomerEmailVerification,
    sendExtraChargeEmailForNetPaidShipments,
  };
}
