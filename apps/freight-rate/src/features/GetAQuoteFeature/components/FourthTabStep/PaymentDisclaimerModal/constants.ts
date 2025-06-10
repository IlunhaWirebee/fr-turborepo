export const rawDisclaimerText = `By proceeding with this payment, you agree to the following terms:   
              In the event that an LTL (Less Than Truckload) carrier charges FreightRate.com for any
              additional accessorial fees related to your shipment (such as liftgate service,
              residential delivery, limited access, reclassification, redelivery, or other
              accessorial services) after the initial payment, documented proof must be provided to
              our team in order to dispute the charges. If the proper documentation or proof is not
              provided by you, the additional charges remain valid.
              If these additional charges are not paid by you within a reasonable time frame upon
              notification, FreightRate.com reserves the right to collect payment for these fees
              directly from the card used in this transaction.
              Your acceptance of this payment signifies your agreement to these terms.`;

export const disclaimerCheckboxLabel = `I have read, understand, and agree to the terms regarding potential additional LTL charges and authorize payments as described above.`;

export const getRawDisclaimerTextForLaterPayCases = (paymentTerms: string) => {
  return `By proceeding, you acknowledge and agree to the selected payment terms for your account/shipment: ${paymentTerms
    .split('_')
    .join(' ')}.
You agree to pay all charges incurred, including the initial shipment cost (where applicable based on your selected terms) and any subsequently incurred accessorial fees (such as liftgate service, residential delivery, limited access, reclassification, redelivery, or other additional services), strictly according to these agreed-upon payment terms.
In the event that an LTL carrier charges FreightRate.com for any additional accessorial fees related to your shipment after the initial booking, documented proof must be provided by you to our team within a reasonable timeframe in order to dispute the charges. If the proper documentation or proof is not provided by you, the additional charges remain valid and payable according to your agreed-upon payment terms.
Failure to pay any charges according to your agreed-upon payment terms may result in collection efforts by FreightRate.com, including but not limited to, charging a payment method on file (if applicable) or pursuing other collection remedies.
Your acceptance of these terms signifies your agreement to these conditions.`;
};
