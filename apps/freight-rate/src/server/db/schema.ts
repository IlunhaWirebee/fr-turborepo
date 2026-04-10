import { TaiInvoice } from '@/@types/Shipments';
import { TaiBill, TaiShipmentResponse } from '@/@types/TAI';
import { InferInsertModel, InferSelectModel, relations, sql } from 'drizzle-orm';
import {
  bigint,
  index,
  mysqlTable,
  timestamp,
  varchar,
  text,
  int,
  boolean,
  double,
  json,
  mysqlEnum,
  uniqueIndex,
} from 'drizzle-orm/mysql-core';

export enum UserPaymentTerms {
  PREPAID = 'PRE_PAID',
  NET_15 = 'NET_15',
  NET_30 = 'NET_30',
  NET_45 = 'NET_45',
  NET_60 = 'NET_60',
  DUE_UPON_RECEIPT = 'DUE_UPON_RECEIPT',
}

export const user = mysqlTable(
  'user',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    password: text('password'),
    login: varchar('login', { length: 256 }),
    email: varchar('email', { length: 256 }),
    defaultPaymentMethodId: varchar('defaultPaymentMethodId', { length: 256 }),
    firstName: varchar('firstName', { length: 256 }),
    lastName: varchar('lastName', { length: 256 }),
    companyName: varchar('companyName', { length: 256 }),
    officeNumber: varchar('officeNumber', { length: 256 }),
    mobileNumber: varchar('mobileNumber', { length: 256 }),
    hubspotContactId: varchar('hubspotContactId', { length: 256 }),
    hubspotCompanyId: varchar('hubspotCompanyId', { length: 256 }),
    isAdminUser: varchar('isAdminUser', { length: 256 }),
    isMainUser: varchar('isMainUser', { length: 256 }),
    customerId: varchar('customerId', { length: 256 }),
    staffId: varchar('staffId', { length: 256 }),
    isGodUser: varchar('isGodUser', { length: 256 }),
    isIndividualUser: boolean('isIndividualUser'),
    zohoAccountId: varchar('zohoAccountId', { length: 256 }),
    zohoContactId: varchar('zohoContactId', { length: 256 }),
    zohoEnrichedFrom: varchar('zohoEnrichedFrom', { length: 256 }),
    paymentTerms: varchar('paymentTerms', { length: 256 })
      .default(UserPaymentTerms.PREPAID)
      .notNull(),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (user) => ({
    nameIndex: index('name_idx').on(user.auth0UserId),
    staffIdIndex: index('staffId_idx').on(user.staffId),
    emailIndex: index('email_idx').on(user.email),
    customerIdIndex: index('customerId_idx').on(user.customerId),
  }),
);
export const userRelations = relations(user, ({ one }) => ({
  shipment: one(shipments, {
    fields: [user.customerId],
    references: [shipments.companyId],
  }),
}));

export const resetUserPassword = mysqlTable(
  'resetUserPassword',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    token: varchar('token', { length: 256 }),
    expiredAt: timestamp('expired_at'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (resetUserPassword) => ({
    nameIndex: index('name_idx').on(resetUserPassword.auth0UserId),
  }),
);

export const signUpEmailToken = mysqlTable(
  'signUpEmailToken',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    email: varchar('email', { length: 256 }),
    token: varchar('token', { length: 256 }),
    isResent: boolean('isResent').notNull().default(false),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (signUpEmailToken) => ({
    nameIndex: index('name_idx').on(signUpEmailToken.email),
  }),
);
export const signUpStaffEmailToken = mysqlTable(
  'signUpStaffEmailToken',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    email: varchar('email', { length: 256 }),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    token: varchar('token', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (signUpStaffEmailToken) => ({
    nameIndex: index('name_idx').on(signUpStaffEmailToken.email),
  }),
);
export const addressBook = mysqlTable(
  'addressBook',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    companyId: varchar('companyId', { length: 256 }),
    staffId: varchar('staffId', { length: 256 }),
    state: varchar('state', { length: 256 }),
    city: varchar('city', { length: 256 }),
    lat: double('lat'),
    lng: double('lng'),
    country: varchar('country', { length: 256 }),
    companyName: varchar('companyName', { length: 256 }),
    firstName: varchar('firstName', { length: 256 }),
    lastName: varchar('lastName', { length: 256 }),
    email: varchar('email', { length: 256 }),
    phone: varchar('phone', { length: 256 }),
    address1: varchar('address1', { length: 256 }),
    address2: varchar('address2', { length: 256 }),
    zipCode: varchar('zipCode', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (addressBook) => ({
    nameIndex: index('name_idx').on(addressBook.companyName),
  }),
);
export const itemCatalog = mysqlTable(
  'itemCatalog',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    companyId: varchar('companyId', { length: 256 }),
    staffId: varchar('staffId', { length: 256 }),
    itemDescription: varchar('itemDescription', { length: 256 }),
    nmfc: varchar('nmfc', { length: 256 }),
    weight: int('weight'),
    quantity: int('quantity'),
    packaging: varchar('packaging', { length: 256 }),
    length: int('length'),
    width: int('width'),
    height: int('height'),
    freightClass: varchar('freightClass', { length: 256 }),
    hazardousMaterials: boolean('hazardousMaterials'),
    UNNumber: varchar('UNNumber', { length: 256 }),
    packingGroup: varchar('packingGroup', { length: 256 }),
    quoteTableId: int('quoteTableId'),
    shipmentTableId: int('shipmentTableId'),
    quoteLineItem: boolean('quoteLineItem'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (itemCatalog) => ({
    nameIndex: index('name_idx').on(itemCatalog.companyId),
    companyIdIntex: index('companyId_idx').on(itemCatalog.companyId),
    shipmentIdIndex: index('shipmentId_idx').on(itemCatalog.shipmentTableId),
  }),
);

export const itemCatalogRelations = relations(itemCatalog, ({ one }) => ({
  quoteItem: one(quoteItems, {
    fields: [itemCatalog.quoteTableId],
    references: [quoteItems.id],
  }),
  shipmentQuoteItem: one(shipments, {
    fields: [itemCatalog.shipmentTableId],
    references: [shipments.id],
  }),
}));
export const defaultCompanyUnits = mysqlTable(
  'defaultCompanyUnits',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    companyId: varchar('companyId', { length: 256 }),
    staffId: varchar('staffId', { length: 256 }),
    defaultUnits: varchar('defaultUnits', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (defaultCompanyUnits) => ({
    nameIndex: index('name_idx').on(defaultCompanyUnits.companyId),
  }),
);

export const quoteItems = mysqlTable('quoteItems', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  auth0UserId: varchar('auth0UserId', { length: 256 }),
  companyId: varchar('companyId', { length: 256 }),
  staffId: varchar('staffId', { length: 256 }),
  shipmentType: varchar('shipmentType', { length: 256 }),
  originZip: varchar('originZip', { length: 256 }),
  originCity: varchar('originCity', { length: 256 }),
  originState: varchar('originState', { length: 256 }),
  destinationZip: varchar('destinationZip', { length: 256 }),
  destinationCity: varchar('destinationCity', { length: 256 }),
  destinationState: varchar('destinationState', { length: 256 }),
  origin: varchar('origin', { length: 256 }),
  destination: varchar('destination', { length: 256 }),
  originPositionsLatitude: double('originPositionsLatitude'),
  originPositionsLongitude: double('originPositionsLongitude'),
  destinationPositionsLatitude: double('destinationPositionsLatitude'),
  destinationPositionsLongitude: double('destinationPositionsLongitude'),
  originCountry: varchar('originCountry', { length: 256 }),
  destinationCountry: varchar('destinationCountry', { length: 256 }),
  distance: varchar('distance', { length: 256 }),
  units: varchar('units', { length: 256 }),
  stackable: boolean('stackable'),
  originAccessorials: json('originAccessorials').$type<string[]>(),
  destinationAccessorials: json('destinationAccessorials').$type<string[]>(),
  originAccessorialBusinesDockAndForkliftSelected: boolean(
    'originAccessorialBusinesDockAndForkliftSelected',
  ),
  destinationAccessorialBusinesDockAndForkliftSelected: boolean(
    'destinationAccessorialBusinesDockAndForkliftSelected',
  ),
  originAccessorialsType: varchar('originAccessorialsType', { length: 256 }),
  destinationAccessorialsType: varchar('destinationAccessorialsType', { length: 256 }),
  pickUpDate: varchar('pickUpDate', { length: 256 }),
  mawbNumber: varchar('mawbNumber', { length: 256 }),
  loadReleaseNumber: varchar('loadReleaseNumber', { length: 256 }),
  hawbNumber: varchar('hawbNumber', { length: 256 }),
  lastFreeDay: varchar('lastFreeDay', { length: 256 }),
  shipmentId: int('shipmentId'),
  createdAt: timestamp('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updatedAt').onUpdateNow(),
});
export const quoteItemsRelations = relations(quoteItems, ({ many }) => ({
  rateQuotes: many(rateQuotes),
  itemCatalog: many(itemCatalog),
}));

export const rateQuotes = mysqlTable('rateQuotes', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  auth0UserId: varchar('auth0UserId', { length: 256 }),
  companyId: varchar('companyId', { length: 256 }),
  staffId: varchar('staffId', { length: 256 }),
  carrierSCAC: varchar('carrierSCAC', { length: 256 }),
  carrierName: varchar('carrierName', { length: 256 }),
  tariffDescription: varchar('tariffDescription', { length: 256 }),
  transitTime: int('transitTime'),
  serviceLevel: varchar('serviceLevel', { length: 256 }),
  priceLineHaul: double('priceLineHaul'),
  priceFuelSurcharge: double('priceFuelSurcharge'),
  priceAccessorials:
    json('priceAccessorials').$type<[{ accessorialCode: string; accessorialPrice: number }]>(),
  priceTotal: double('priceTotal'),
  pricingInstructions: text('pricingInstructions'),
  usedLiabilityCoverage: double('usedLiabilityCoverage'),
  newLiabilityCoverage: double('newLiabilityCoverage'),
  tsaCompliance: varchar('tsaCompliance', { length: 256 }),
  apiQuoteNumber: varchar('apiQuoteNumber', { length: 256 }),
  quoteTableId: int('quoteTableId'),
});
export const rateQuotesRelations = relations(rateQuotes, ({ one }) => ({
  quoteItem: one(quoteItems, {
    fields: [rateQuotes.quoteTableId],
    references: [quoteItems.id],
  }),
}));

export const shipments = mysqlTable(
  'shipments',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    shipmentId: int('shipmentId'),
    companyId: varchar('companyId', { length: 256 }),
    staffId: varchar('staffId', { length: 256 }),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    deliveryDate: varchar('deliveryDate', { length: 256 }),
    pickupLocation: varchar('pickupLocation', { length: 256 }),
    dropOffLocation: varchar('dropOffLocation', { length: 256 }),
    carrierSCAC: varchar('carrierSCAC', { length: 256 }),
    carrierName: varchar('carrierName', { length: 256 }),
    priceTotal: double('priceTotal'),
    priceLineHaul: double('priceLineHaul'),
    priceFuelSurcharge: double('priceFuelSurcharge'),
    accessorialsSum: double('accessorialsSum'),
    totalSell: double('totalSell'),
    paidAmount: double('paidAmount'),
    status: varchar('status', { length: 256 }),
    taiStatus: varchar('taiStatus', { length: 256 }),
    paymentStatus: varchar('paymentStatus', { length: 256 }),
    stackable: boolean('stackable'),
    mileage: double('mileage'),
    shipmentType: varchar('shipmentType', { length: 256 }),
    dimensionUnits: varchar('dimensionUnits', { length: 256 }),
    weightUnits: varchar('weightUnits', { length: 256 }),
    latitude: double('latitude'),
    longitude: double('longitude'),
    lastLocationUpdate: varchar('lastLocationUpdate', { length: 256 }),
    podSignedBy: varchar('podSignedBy', { length: 256 }),
    shipperReferenceNumber: varchar('shipperReferenceNumber', { length: 256 }),
    customerPONumber: varchar('customerPONumber', { length: 256 }),
    initialTaiShipmentJson: json('initialTaiShipmentJson').$type<TaiShipmentResponse>(),
    createdByRole: varchar('createdByRole', { length: 256 }),
    hubspotDealId: varchar('hubspotDealId', { length: 256 }),
    createdShipmentNumberPosition: int('createdShipmentNumberPosition'),
    shipmentPaymentTerms: varchar('shipmentPaymentTerms', { length: 256 }),
    isNetPayment: boolean('isNetPayment').default(false).notNull(),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (shipments) => ({
    idIndex: index('id_idx').on(shipments.shipmentId),
    companyIdIndex: index('companyId_idx').on(shipments.companyId),
  }),
);

export const shipmentsRelations = relations(shipments, ({ many }) => ({
  itemCatalog: many(itemCatalog),
  shipmentsDocuments: many(shipmentsDocuments),
  shipmentStops: many(shipmentStops),
  extraCharges: many(extraCharges),
  transactions: many(shipmentTransactions),
  priceLineItems: many(shipmentsPriceLineItems),
  users: many(user),
  invoices: many(invoices),
}));

export const shipmentsDocuments = mysqlTable(
  'shipmentsDocuments',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    shipmentId: int('shipmentId'),
    attachmentUrl: varchar('attachmentUrl', { length: 256 }),
    attachmentType: varchar('attachmentType', { length: 256 }),
    documentId: int('documentId'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (shipmentsDocuments) => ({
    shipmentIdIndex: index('shipmentId_idx').on(shipmentsDocuments.shipmentId),
    documentIdIndex: index('documentId_idx').on(shipmentsDocuments.documentId),
  }),
);

export const shipmentsDocumentsRelations = relations(shipmentsDocuments, ({ one }) => ({
  shipmentsDocument: one(shipments, {
    fields: [shipmentsDocuments.shipmentId],
    references: [shipments.shipmentId],
  }),
  invoiceDocument: one(invoices, {
    fields: [shipmentsDocuments.shipmentId],
    references: [invoices.shipmentId],
  }),
}));

export const shipmentStops = mysqlTable(
  'shipmentStops',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    shipmentId: int('shipmentId'),
    companyName: varchar('companyName', { length: 256 }),
    streetAddress: varchar('streetAddress', { length: 256 }),
    streetAddressTwo: varchar('streetAddressTwo', { length: 256 }),
    city: varchar('city', { length: 256 }),
    state: varchar('state', { length: 256 }),
    zipCode: varchar('zipCode', { length: 256 }),
    country: varchar('country', { length: 256 }),
    contactName: varchar('contactName', { length: 256 }),
    phone: varchar('phone', { length: 256 }),
    fax: varchar('fax', { length: 256 }),
    email: varchar('email', { length: 256 }),
    instructions: varchar('instructions', { length: 1024 }),
    notes: varchar('notes', { length: 1024 }),
    estimatedReadyDateTime: varchar('estimatedReadyDateTime', { length: 256 }),
    estimatedCloseDateTime: varchar('estimatedCloseDateTime', { length: 256 }),
    actualArrivalDateTime: varchar('actualArrivalDateTime', { length: 256 }),
    stopType: varchar('stopType', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (shipmentStops) => ({
    shipmentIdIndex: index('shipmentId_idx').on(shipmentStops.shipmentId),
  }),
);
export const shipmentsStopsRelations = relations(shipmentStops, ({ one }) => ({
  shipmentsDocument: one(shipments, {
    fields: [shipmentStops.shipmentId],
    references: [shipments.shipmentId],
  }),
}));

export const shipmentCancellationRequests = mysqlTable('shipmentCancellationRequests', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  companyId: varchar('companyId', { length: 256 }),
  staffId: varchar('staffId', { length: 256 }),
  auth0UserId: varchar('auth0UserId', { length: 256 }),
  shipmentId: int('shipmentId'),
  reason: varchar('reason', { length: 256 }),
  createdAt: timestamp('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updatedAt').onUpdateNow(),
});
export const shipmentsPriceLineItems = mysqlTable(
  'shipmentsPriceLineItems',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    companyId: int('companyId'),
    shipmentId: int('shipmentId'),
    invoiceLineItemId: int('invoiceLineItemId'),
    description: varchar('description', { length: 256 }),
    amount: double('amount'),
    chargeType: varchar('chargeType', { length: 256 }),
    accessorialType: varchar('accessorialType', { length: 256 }),
    accessorialId: int('accessorialId'),
    accessorialName: varchar('accessorialName', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (shipmentsPriceLineItems) => ({
    companyIdIndex: index('companyId_idx').on(shipmentsPriceLineItems.companyId),
    shipmentIdIndex: index('shipmentId_idx').on(shipmentsPriceLineItems.shipmentId),
    invoiceLineItemIdIndex: index('invoiceLineItemId_idx').on(
      shipmentsPriceLineItems.invoiceLineItemId,
    ),
  }),
);
export const shipmentsPriceLineItemsRelations = relations(shipmentsPriceLineItems, ({ one }) => ({
  shipmentsPriceLineItems: one(shipments, {
    fields: [shipmentsPriceLineItems.shipmentId],
    references: [shipments.shipmentId],
  }),
}));

export const shipmentsPriceLineItemsChangesLog = mysqlTable(
  'shipmentsPriceLineItemsChangesLog',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    versionId: int('versionId').notNull().default(1),
    companyId: int('companyId'),
    shipmentId: int('shipmentId'),
    invoiceLineItemId: int('invoiceLineItemId'),
    description: varchar('description', { length: 256 }),
    amount: double('amount'),
    chargeType: varchar('chargeType', { length: 256 }),
    accessorialType: varchar('accessorialType', { length: 256 }),
    accessorialId: int('accessorialId'),
    accessorialName: varchar('accessorialName', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (shipmentsPriceLineItems) => ({
    companyIdIndex: index('companyId_idx').on(shipmentsPriceLineItems.companyId),
    shipmentIdIndex: index('shipmentId_idx').on(shipmentsPriceLineItems.shipmentId),
    invoiceLineItemIdIndex: index('invoiceLineItemId_idx').on(
      shipmentsPriceLineItems.invoiceLineItemId,
    ),
  }),
);

export const shipmentsPriceLineItemsChangesLogRelations = relations(
  shipmentsPriceLineItemsChangesLog,
  ({ one }) => ({
    shipmentsPriceLineItems: one(shipments, {
      fields: [shipmentsPriceLineItemsChangesLog.shipmentId],
      references: [shipments.shipmentId],
    }),
  }),
);

export const staxCustomers = mysqlTable('staxCustomes', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  companyId: varchar('companyId', { length: 256 }).notNull(),
  staffId: varchar('staffId', { length: 256 }),
  auth0UserId: varchar('auth0UserId', { length: 256 }),
  staxCustomerId: varchar('staxCustomerId', { length: 256 }).notNull(),
  createdAt: timestamp('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updatedAt').onUpdateNow(),
});

export const stripeCustomers = mysqlTable('stripeCustomers', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  companyId: varchar('companyId', { length: 256 }).notNull(),
  staffId: varchar('staffId', { length: 256 }),
  auth0UserId: varchar('auth0UserId', { length: 256 }),
  stripeCustomerId: varchar('stripeCustomerId', { length: 256 }).notNull(),
  createdAt: timestamp('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updatedAt').onUpdateNow(),
});

export const dwollaCustomers = mysqlTable(
  'dwollaCustomers',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    companyId: varchar('companyId', { length: 256 }).notNull(),
    staffId: varchar('staffId', { length: 256 }),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    dwollaId: varchar('dwollaId', { length: 256 }).notNull(),
    type: varchar('type', { length: 256 }).notNull(),
    status: varchar('status', { length: 256 }).notNull(),
    isUserNotifiedAboutStoppingDwolla: boolean('isUserNotifiedAboutStoppingDwolla').default(false),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (dwollaCustomers) => ({
    companyIdIndex: index('companyId_idx').on(dwollaCustomers.companyId),
    dwollaIdIndex: index('dwollaId_idx').on(dwollaCustomers.dwollaId),
    isUserNotifiedAboutStoppingDwollaIndex: index('isUserNotifiedAboutStoppingDwolla_idx').on(
      dwollaCustomers.isUserNotifiedAboutStoppingDwolla,
    ),
  }),
);

export const dwollaFundingSource = mysqlTable('dwollaFundingSource', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  companyId: varchar('companyId', { length: 256 }).notNull(),
  staffId: varchar('staffId', { length: 256 }),
  dwollaCustomerId: varchar('dwollaCustomerId', { length: 256 }),
  fundingSourceId: varchar('fundingSourceId', { length: 256 }),
  status: varchar('status', { length: 256 }),
  microDepositStatus: varchar('microDepositStatus', { length: 256 }),
  name: varchar('name', { length: 256 }),
  type: varchar('type', { length: 256 }),
  bankName: varchar('bankName', { length: 256 }),
  bankLogoUrl: varchar('bankLogoUrl', { length: 256 }),
  accountNumber: varchar('accountNumber', { length: 256 }),
  createdAt: timestamp('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updatedAt').onUpdateNow(),
});

export const extraCharges = mysqlTable(
  'extraCharges',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    companyId: varchar('companyId', { length: 256 }).notNull(),
    staffId: varchar('staffId', { length: 256 }),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    shipmentId: int('shipmentId'),
    additionalCharge: double('additionalCharge'),
    status: varchar('status', { length: 256 }),
    type: varchar('type', { length: 256 }),
    transactionId: varchar('transactionId', { length: 256 }),
    paymentIntentId: varchar('paymentIntentId', { length: 256 }),
    createdFromBackOfficeShipmentCreation: boolean('createdFromBackOfficeShipmentCreation'),
    createdBeforeMainPayment: boolean('createdBeforeMainPayment'),
    createdBasedOnFailedPayment: boolean('createdBasedOnFailedPayment').default(false),
    invoiceId: int('invoiceId'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (extraCharges) => ({
    companyIdIndex: index('companyId_idx').on(extraCharges.companyId),
    shipmentIdIndex: index('shipmentId_idx').on(extraCharges.shipmentId),
    transactionIdIndex: index('transactionId_idx').on(extraCharges.transactionId),
    invoiceIdIndex: index('invoiceId_idx').on(extraCharges.invoiceId),
  }),
);

export const extraChargesRelations = relations(extraCharges, ({ one }) => ({
  extraCharges: one(shipments, {
    fields: [extraCharges.shipmentId],
    references: [shipments.shipmentId],
  }),
}));

export const staxShipmentTransactions = mysqlTable('staxShipmentTransactions', {
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
  companyId: varchar('companyId', { length: 256 }).notNull(),
  shipmentId: int('shipmentId'),
  transactionId: varchar('transactionId', { length: 256 }).notNull(),
  transactionDate: varchar('transactionDate', { length: 256 }).notNull(),
  PaymentMethodId: varchar('PaymentMethodId', { length: 256 }),
  staxCustomerId: varchar('staxCustomerId', { length: 256 }),
  method: varchar('method', { length: 256 }),
  lastFour: varchar('lastFour', { length: 256 }),
  cardType: varchar('cardType', { length: 256 }),
  cardExp: varchar('cardExp', { length: 256 }),
  totalAmount: double('totalAmount').notNull(),
  isVoided: boolean('isVoided'),
  totalRefunded: double('totalRefunded'),
  isAddedToTaiInvoice: boolean('isAddedToTaiInvoice').default(false),
  isCreatedFromTaiAfterSync: boolean('isCreatedFromTaiAfterSync').default(false),
  createdAt: timestamp('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updatedAt').onUpdateNow(),
});

export const staxShipmentTransactionsRelations = relations(staxShipmentTransactions, ({ one }) => ({
  staxShipmentTransaction: one(shipments, {
    fields: [staxShipmentTransactions.shipmentId],
    references: [shipments.shipmentId],
  }),
}));

export const shipmentTransactions = mysqlTable(
  'stripeShipmentTransactions',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    companyId: varchar('companyId', { length: 256 }).notNull(),
    paidByAuth0UserId: varchar('paidByAuth0UserId', { length: 256 }),
    shipmentId: int('shipmentId'),
    transactionId: varchar('transactionId', { length: 256 }).notNull(),
    transactionDate: varchar('transactionDate', { length: 256 }).notNull(),
    paymentMethodId: varchar('paymentMethodId', { length: 256 }),
    stripeCustomerId: varchar('stripeCustomerId', { length: 256 }),
    dwollaCustomerId: varchar('dwollaCustomerId', { length: 256 }),
    dwollaFoundingSourceId: varchar('dwollaFoundingSourceId', { length: 256 }),
    dwollaBankUrl: varchar('dwollaBankUrl', { length: 256 }),
    dwollaBankType: varchar('dwollaCardType', { length: 256 }),
    dwollaBankAccNum: varchar('dwollaBankAccNum', { length: 256 }),
    dwollaBankName: varchar('dwollaBankName', { length: 256 }),
    status: varchar('status', { length: 256 }),
    method: varchar('method', { length: 256 }),
    lastFour: varchar('lastFour', { length: 256 }),
    cardType: varchar('cardType', { length: 256 }),
    expMonth: int('expMonth'),
    expYear: int('expYear'),
    totalAmount: double('totalAmount').notNull(),
    totalRefunded: double('totalRefunded'),
    isAddedToTaiInvoice: boolean('isAddedToTaiInvoice').default(false),
    totalAmountAppliedToInvoice: double('totalAmountAppliedToInvoice'),
    isCreatedFromTaiAfterSync: boolean('isCreatedFromTaiAfterSync').default(false),
    isPaymentFromTai: boolean('isPaymentFromTai'),
    invoicePaymentId: int('invoicePaymentId'),
    extraChargeId: int('extraChargeId'),
    bankAccountType: varchar('bankAccountType', { length: 256 }),
    bankAccountLast4: varchar('bankAccountLast4', { length: 256 }),
    bankAccountName: varchar('bankAccountName', { length: 256 }),
    refundedTransactionInternalId: int('refundedTransactionInternalId'),
    taiInvoicePaymentLineItemId: int('taiInvoicePaymentLineItemId'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (shipmentTransactions) => ({
    shipmentIdIndex: index('shipmentId_idx').on(shipmentTransactions.shipmentId),
    companyIdIndex: index('companyId_idx').on(shipmentTransactions.companyId),
    transactionIdIndex: index('transactionId_idx').on(shipmentTransactions.transactionId),
    taiInvoicePaymentLineItemIdIndex: index('taiInvoicePaymentLineItemId_idx').on(
      shipmentTransactions.taiInvoicePaymentLineItemId,
    ),
  }),
);

export const shipmentTransactionsRelations = relations(shipmentTransactions, ({ one }) => ({
  shipmentTransactions: one(shipments, {
    fields: [shipmentTransactions.shipmentId],
    references: [shipments.shipmentId],
  }),
}));

export const invoices = mysqlTable(
  'invoices',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    companyId: varchar('companyId', { length: 256 }).notNull(),
    invoiceId: int('invoiceId').notNull(),
    shipmentId: int('shipmentId'),
    invoiceNumber: varchar('invoiceNumber', { length: 256 }),
    totalAmount: double('totalAmount'),
    totalAmountApplied: double('totalAmountApplied'),
    invoiceDate: varchar('invoiceDate', { length: 256 }),
    paymentType: varchar('paymentType', { length: 256 }),
    fullyPaidDate: varchar('fullyPaidDate', { length: 256 }),
    paymentStatus: varchar('paymentStatus', { length: 256 }),
    fullTaiInvoice: json('fullTaiInvoice').$type<TaiInvoice>(),
    isCreatedFromTaiAfterSync: boolean('isCreatedFromTaiAfterSync').default(false),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (invoices) => ({
    companyIdIndex: index('companyId_idx').on(invoices.companyId),
    shipmentIdIndex: index('shipmentId_idx').on(invoices.shipmentId),
    invoiceIdIndex: index('invoiceId_idx').on(invoices.invoiceId),
    invoiceNumberIndex: index('invoiceNumber_idx').on(invoices.invoiceNumber),
  }),
);

export const invoicesRelations = relations(invoices, ({ many, one }) => ({
  invoiceDocument: many(shipmentsDocuments),
  shipment: one(shipments, {
    fields: [invoices.shipmentId],
    references: [shipments.shipmentId],
  }),
}));

const shiplifyLocationsConfidences = ['A1', 'A2', 'A3', 'A4', 'U1', 'U2', 'U3', 'U4', ''] as const;

export const shiplifyLocations = mysqlTable(
  'shiplifyLocations',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    shiplifyId: varchar('shiplifyId', { length: 256 }).notNull(),
    locationName: varchar('locationName', { length: 256 }),
    address: varchar('address', { length: 256 }),
    address2: varchar('address2', { length: 256 }),
    city: varchar('city', { length: 256 }),
    state: varchar('state', { length: 256 }),
    postalCode: varchar('postalCode', { length: 256 }),
    tariffItemsConfidence: mysqlEnum('tariffItemsConfidence', shiplifyLocationsConfidences),
    tariffItemsShipperCodes: json('tariffItemsShipperCodes').$type<string[]>(),
    tariffItemsConsigneeCodes: json('tariffItemsConsigneeCodes').$type<string[]>(),
    locationTypesConfidence: mysqlEnum('locationTypesConfidence', shiplifyLocationsConfidences),
    locationTypes: json('locationTypes').$type<string[]>(),
    dockAccessConfidence: mysqlEnum('dockAccessConfidence', shiplifyLocationsConfidences),
    dockAccess: varchar('dockAccess', { length: 256 }),
    forkliftConfidence: mysqlEnum('forkliftConfidence', shiplifyLocationsConfidences),
    forklift: varchar('forklift', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (shiplifyLocation) => ({
    shiplifyIdIndex: index('shiplifyId_idx').on(shiplifyLocation.shiplifyId),
    addressIndex: index('address_idx').on(shiplifyLocation.address),
    cityIndex: index('city_idx').on(shiplifyLocation.city),
    stateIndex: index('state_idx').on(shiplifyLocation.state),
    postalCodeIndex: index('postalCode_idx').on(shiplifyLocation.postalCode),
  }),
);

export const disclaimerAgreements = mysqlTable(
  'disclaimerAgreements',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    companyId: int('companyId').notNull(),
    staffId: int('staffId'),
    auth0UserId: varchar('auth0UserId', { length: 256 }),
    shipmentId: int('shipmentId'),
    firstName: varchar('firstName', { length: 256 }),
    lastName: varchar('lastName', { length: 256 }),
    companyName: varchar('companyName', { length: 256 }),
    shipmentAmount: double('orderAmount'),
    paymentAttemptId: varchar('paymentAttemptId', { length: 256 }),
    disclaimerTextShown: text('disclaimerTextShown'),
    checkboxLabelShown: text('checkboxLabelShown'),
    userAgent: text('userAgent'),
    ipAddress: varchar('ipAddress', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (disclaimerAgreements) => ({
    companyIdIndex: index('companyId_idx').on(disclaimerAgreements.companyId),
    shipmentIdIndex: index('shipmentId_idx').on(disclaimerAgreements.shipmentId),
    paymentAttemptIdIndex: index('paymentAttemptId_idx').on(disclaimerAgreements.paymentAttemptId),
    auth0UserIdIndex: index('auth0UserId_idx').on(disclaimerAgreements.auth0UserId),
  }),
);

export const quickBooksRefreshTokens = mysqlTable('quickbooksRefreshTokens', {
  id: bigint('id', { mode: 'number' }).autoincrement().primaryKey(),
  refreshToken: text('refreshToken').notNull(),
  createdAt: timestamp('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updatedAt').onUpdateNow(),
});

export const companyShipmentsTotalsByStatus = mysqlTable(
  'companyShipmentsTotalsByStatus',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    companyId: int('companyId').notNull(),
    totalBooked: int('totalBooked'),
    totalDelivered: int('totalDelivered'),
    totalCanceled: int('totalCanceled'),
    dateOfLastBookedShipment: varchar('dateOfLastBookedShipment', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (companyShipmentsTotalsByStatus) => ({
    companyIdIndex: index('companyId_idx').on(companyShipmentsTotalsByStatus.companyId),
  }),
);

export const vendors = mysqlTable(
  'vendors',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    name: varchar('name', { length: 256 }).notNull(),
    taiId: int('taiId'),
    qbId: varchar('qbId', { length: 256 }),
    type: varchar('type', { length: 256 }),
    country: varchar('country', { length: 256 }),
    state: varchar('state', { length: 256 }),
    city: varchar('city', { length: 256 }),
    streetAddress: varchar('streetAddress', { length: 256 }),
    zipCode: varchar('zipCode', { length: 256 }),
    phone: varchar('phone', { length: 256 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (vendors) => ({
    taiIdIndex: index('taiId_idx').on(vendors.taiId),
    qbIdIndex: index('qbId_idx').on(vendors.qbId),
  }),
);

export enum BillTransactionType {
  BILL = 'BILL',
  VENDOR_CREDIT = 'VENDOR_CREDIT',
}

export const bills = mysqlTable(
  'bills',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    taiBillId: int('taiBillId').notNull(),
    taiBillNumber: varchar('taiBillNumber', { length: 256 }).notNull(),
    qbBillId: varchar('qbBillId', { length: 256 }),
    qbTxnId: varchar('qbTxnId', { length: 256 }),
    transactionType: mysqlEnum('transactionType', [
      BillTransactionType.BILL,
      BillTransactionType.VENDOR_CREDIT,
    ])
      .default(BillTransactionType.BILL)
      .notNull(),
    vendorId: int('vendorId').notNull(),
    taiVendorId: int('taiVendorId').notNull(),
    totalAmount: double('totalAmount').notNull(),
    totalAmountApplied: double('totalAmountApplied').notNull(),
    rawTaiBill: json('rawTaiBill').$type<TaiBill>(),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (bills) => ({
    qbBillIdIndex: index('qbBillId_idx').on(bills.qbBillId),
    qbTxnIdIndex: index('qbTxnId_idx').on(bills.qbTxnId),
    vendorIdIndex: index('vendorId_idx').on(bills.vendorId),
    qbTxnTypeAndIdIndex: index('qbTxnTypeAndId_idx').on(bills.transactionType, bills.qbTxnId),
    taiBillIdUniqueIndex: uniqueIndex('taiBillId_unique_idx').on(bills.taiBillId),
  }),
);

export const quickBooksPayments = mysqlTable(
  'quickBooksPayments',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),
    taiBillPaymentId: int('taiBillPaymentId'),
    qbPaymentId: varchar('qbPaymentId', { length: 256 }),
    billId: int('billId'),
    qbBillId: varchar('qbBillId', { length: 256 }),
    amount: double('amount'),
    paymentDate: varchar('paymentDate', { length: 256 }),
    type: varchar('type', { length: 256 }),
    rawQBPayment: json('rawQBPayment'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updatedAt').onUpdateNow(),
  },
  (quickBooksPayments) => ({
    taiBillPaymentIdIndex: index('taiBillPaymentId_idx').on(quickBooksPayments.taiBillPaymentId),
    qbPaymentIdIndex: index('qbPaymentId_idx').on(quickBooksPayments.qbPaymentId),
    billIdIndex: index('billId_idx').on(quickBooksPayments.billId),
  }),
);

export type User = InferSelectModel<typeof user>;
export type UserInsert = InferInsertModel<typeof user>;

export type ResetUserPassword = InferSelectModel<typeof resetUserPassword>;
export type ResetUserPasswordInsert = InferInsertModel<typeof resetUserPassword>;

export type Shipment = InferSelectModel<typeof shipments>;
export type ShipmentInsert = InferInsertModel<typeof shipments>;

export type ExtraCharge = InferSelectModel<typeof extraCharges>;
export type ExtraChargeInsert = InferInsertModel<typeof extraCharges>;

export type ShipmentTransaction = InferSelectModel<typeof shipmentTransactions>;
export type ShipmentTransactionInsert = InferInsertModel<typeof shipmentTransactions>;

export type DwollaCustomer = InferSelectModel<typeof dwollaCustomers>;

export type StripeCustomer = InferSelectModel<typeof stripeCustomers>;
export type StripeCustomerInsert = InferInsertModel<typeof stripeCustomers>;

export type FreightRateShiplifyLocation = InferSelectModel<typeof shiplifyLocations>;
export type FreightRateShiplifyLocationInsert = InferInsertModel<typeof shiplifyLocations>;

export type Invoice = InferSelectModel<typeof invoices>;
export type InvoiceInsert = InferInsertModel<typeof invoices>;

export type DisclaimerAgreement = InferSelectModel<typeof disclaimerAgreements>;
export type DisclaimerAgreementInsert = InferInsertModel<typeof disclaimerAgreements>;

export type ShipmentStops = InferSelectModel<typeof shipmentStops>;
export type ShipmentStopsInsert = InferInsertModel<typeof shipmentStops>;

export type ItemCatalog = InferSelectModel<typeof itemCatalog>;
export type ItemCatalogInsert = InferInsertModel<typeof itemCatalog>;

export type QuoteItems = InferSelectModel<typeof quoteItems>;
export type QuoteItemsInsert = InferInsertModel<typeof quoteItems>;

export type RateQuotes = InferSelectModel<typeof rateQuotes>;
export type RateQuotesInsert = InferInsertModel<typeof rateQuotes>;

export type ShipmentsDocuments = InferSelectModel<typeof shipmentsDocuments>;
export type ShipmentsDocumentsInsert = InferInsertModel<typeof shipmentsDocuments>;

export type ShipmentsPriceLineItems = InferSelectModel<typeof shipmentsPriceLineItems>;
export type ShipmentsPriceLineItemsInsert = InferInsertModel<typeof shipmentsPriceLineItems>;

export type SignUpEmailToken = InferSelectModel<typeof signUpEmailToken>;
export type SignUpStaffEmailToken = InferSelectModel<typeof signUpStaffEmailToken>;

export type AddressBook = InferSelectModel<typeof addressBook>;
export type AddressBookInsert = InferInsertModel<typeof addressBook>;

export type DefaultCompanyUnits = InferSelectModel<typeof defaultCompanyUnits>;
export type DefaultCompanyUnitsInsert = InferInsertModel<typeof defaultCompanyUnits>;

export type ShipmentCancellationRequests = InferSelectModel<typeof shipmentCancellationRequests>;
export type ShipmentCancellationRequestsInsert = InferInsertModel<
  typeof shipmentCancellationRequests
>;

export type QuickBooksRefreshToken = InferSelectModel<typeof quickBooksRefreshTokens>;
export type QuickBooksRefreshTokenInsert = InferInsertModel<typeof quickBooksRefreshTokens>;

export type CustomerShipmentsTotals = InferSelectModel<typeof companyShipmentsTotalsByStatus>;
export type CustomerShipmentsTotalsInsert = InferInsertModel<typeof companyShipmentsTotalsByStatus>;

export type Vendor = InferSelectModel<typeof vendors>;
export type VendorInsert = InferInsertModel<typeof vendors>;

export type Bill = InferSelectModel<typeof bills>;
export type BillInsert = InferInsertModel<typeof bills>;

export type QuickBooksPayment = InferSelectModel<typeof quickBooksPayments>;
export type QuickBooksPaymentInsert = InferInsertModel<typeof quickBooksPayments>;
