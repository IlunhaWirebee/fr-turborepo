import { db } from '@/server/db';
import { eq } from 'drizzle-orm';
import { shipmentsDocuments } from '@/server/db/schema';
import { logger } from '@/lib/services/logsApiProvider';

/**
 *  Update shipment documents
 *  @description This function updates the shipment documents in the database.
 *  It first deletes the existing documents for the given shipment ID and then inserts the new documents.
 *  If no documents are provided, it does nothing.
 *  @param shipmentId - The ID of the shipment to update documents for.
 *  @param documents - An array of documents to be associated with the shipment.
 *  @returns {Promise<void>} - A promise that resolves when the operation is complete.
 * @returns
 */
export const updateShipmentDocuments = async (
  shipmentId: number,
  documents: any[],
): Promise<void> => {
  try {
    if (!documents.length) {
      return;
    }
    await db.delete(shipmentsDocuments).where(eq(shipmentsDocuments.shipmentId, shipmentId));
    const newDocuments = documents.map((document) => {
      return { shipmentId, ...document };
    });
    await db.insert(shipmentsDocuments).values(newDocuments);
  } catch (error) {
    logger.error(
      `<updateShipmentDocuments> ${shipmentId}; documents - ${JSON.stringify(documents)}`,
      error,
    );
  }
};

/**
 * Insert shipment documents
 * @description This function inserts shipment documents into the database.
 * @param shipmentsDocumentsBody - An array of shipment documents to be inserted.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete.
 */
export const insertShipmentDocuments = async (
  shipmentsDocumentsBody: {
    shipmentId: number;
    attachmentUrl: string;
    attachmentType: string;
    documentId?: number;
  }[],
) => {
  try {
    db.insert(shipmentsDocuments).values(shipmentsDocumentsBody);
  } catch (error) {
    logger.error(
      `<insertShipmentDocuments> documents - ${JSON.stringify(shipmentsDocumentsBody)}`,
      error,
    );
  }
};
