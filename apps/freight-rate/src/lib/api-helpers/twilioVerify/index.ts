import twilio from 'twilio';

const TWILIO_ACCOUNT_SID = process.env.NEXT_PRIVATE_TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.NEXT_PRIVATE_TWILIO_AUTH_TOKEN;
const VERIFY_SERVICE_SID = process.env.NEXT_PRIVATE_TWILIO_SERVICE_SID;

if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !VERIFY_SERVICE_SID) {
  throw new Error('Twilio credentials are not set in environment variables');
}

const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

/*
 * Twilio Verify API helper functions
 * @params to - phone number to verify
 */
export async function createVerification(to: string) {
  return await client.verify.v2.services(VERIFY_SERVICE_SID).verifications.create({
    to,
    channel: 'sms',
  });
}
/*
 * Twilio Verify API helper functions
 * @params to - phone number to verify
 */
export async function createVerificationCheck(to: string, code: string) {
  return await client.verify.v2.services(VERIFY_SERVICE_SID).verificationChecks.create({
    to,
    code,
  });
}
