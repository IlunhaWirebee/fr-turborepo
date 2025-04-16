import { Auth0_TokenUserData } from '@/@types/main';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import { shipments } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { format } from 'date-fns';
import { authHelpers } from '@/lib/authHelpers';

const FR_API_USER = 'Freight Rate';
const LINEHAUL_TRANSIT_LEG_STATUS = 'Linehaul Transit Leg Status changed';
const EMAIL_INVOICE_HTML = 'EmailInvoiceHtml';
const PRICING_LOGS = 'Pricing';
const PAYABLE_LOGS = 'Payable';
const ATTACHMENT_ADDED = 'Attachment added';

const allowedAttachmentTypes = ['(Invoice)', '(POD)', '(BOL)'];

const notAllowedActivityTypes = [PRICING_LOGS, PAYABLE_LOGS];

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;
    const { shipmentId } = req.query;

    const { getTaiShipmentActivityLogs } = taiApiHelpers();

    const shipment = await db
      .select()
      .from(shipments)
      .where(eq(shipments.shipmentId, Number(shipmentId)));

    if (
      !shipment.length ||
      (shipment[0].companyId !== companyId && userData?.isGodUser !== 'true')
    ) {
      return res.status(404).json({ error: `'An error occurred`, success: false });
    }

    const taiActivityLogs = await getTaiShipmentActivityLogs(
      shipmentId as string,
      format(shipment[0].createdAt as Date, 'yyyy-MM-dd'),
    );

    const shipmentLogsWithoutFQFApiUser = taiActivityLogs.filter(
      (log) => log.createdByName !== FR_API_USER,
    );

    const shipmentLogsWithoutLinehaulTransitLeg = shipmentLogsWithoutFQFApiUser.filter((log) => {
      return (
        log.activityDescription.includes(LINEHAUL_TRANSIT_LEG_STATUS) === false &&
        log.activityDescription.includes(EMAIL_INVOICE_HTML) === false
      );
    });
    const shipmentLogsWithoutPricing = shipmentLogsWithoutLinehaulTransitLeg.filter(
      (log) => !notAllowedActivityTypes.includes(log.activityType),
    );
    const withFilteredAttachments = shipmentLogsWithoutPricing.filter((log) => {
      if (log.activityDescription.includes(ATTACHMENT_ADDED)) {
        const isAllowed = allowedAttachmentTypes.find((type) =>
          log.activityDescription.includes(type),
        );
        return isAllowed ? log : false;
      }
      return log;
    });

    return res.status(200).json({ success: true, shipmentLogs: withFilteredAttachments });
  } catch (error: any) {
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    logger.error(`Get shipment activity logs error - ${JSON.stringify(error)}`);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
