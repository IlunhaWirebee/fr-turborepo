export interface QuotesResponse {
  id: number;
  auth0UserId: string;
  companyId: string;
  staffId: string;
  shipmentType: string;
  originZip: string;
  destinationZip: string;
  origin: string;
  destination: string;
  originCity: string;
  destinationCity: string;
  originState: string;
  destinationState: string;
  originPositionsLatitude: number;
  originPositionsLongitude: number;
  destinationPositionsLatitude: number;
  destinationPositionsLongitude: number;
  originCountry: string;
  destinationCountry: string;
  distance: string;
  units: string;
  originAccessorials: string[];
  destinationAccessorials: string[];
  originAccessorialBusinesDockAndForkliftSelected: boolean;
  destinationAccessorialBusinesDockAndForkliftSelected: boolean;
  originAccessorialsType: string;
  destinationAccessorialsType: string;
  pickUpDate: string;
  itemCatalog: {
    packaging: string;
    quantity: number;
    weight: number;
  }[];
  rateQuotes: {
    carrierName: string;
    carrierSCAC: string;
    priceTotal: number;
  }[];
  updatedAt: string;
  createdAt: string;
}
