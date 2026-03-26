import { taiApiHelpers, taiPublicApiErrorLogKeyword } from '@/lib/taiApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { scac, serviceLevel, originZip, originCountry, destinationZip, destinationCountry } =
    request.body;

  const { getTerminalInfoFromTai } = taiApiHelpers();

  try {
    const terminalInfoResponse = await getTerminalInfoFromTai({
      scac,
      serviceLevel,
      originZip,
      originCountry,
      destinationZip,
      destinationCountry,
    });

    return response
      .status(200)
      .json({ status: true, terminalInfoResponse: updateTerminalHTML(terminalInfoResponse) });
  } catch (error: any) {
    logger.error(
      `${taiPublicApiErrorLogKeyword} - <getTerminalInfoFromTai> ${JSON.stringify(
        request.body,
      )} Error`,
      error,
    );
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};

function updateTerminalHTML(html: string | any) {
  if (typeof html !== 'string') {
    return html;
  }

  return html
    .replaceAll('Origin Terminal', 'Pickup Terminal')
    .replaceAll('Destination Terminal', 'Drop-off Terminal')
    .replaceAll('Destination terminal', 'Drop-off terminal');
}
