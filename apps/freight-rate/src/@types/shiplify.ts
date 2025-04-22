export interface PreparedShiplifyLocationResponse {
  limitedAccessPickUp: boolean;
  limitedAccessDelivery: boolean;
  appointment: boolean;
  tradeShow: boolean;
  residential: boolean;
  commercial: boolean;
  dockAccess: boolean | string;
  forklift: boolean | string;
}

export interface CreateShiplifyLocation {
  name: string;
  street_address: string;
  street_address2?: string;
  city: string;
  state: string;
  postal_code: string;
  carrier_shortcode?: string;
}

export interface ShiplifyLocationResponse {
  id: string;
  tariff_items: {
    confidence: string;
    shipper: {
      codes: string[];
    };
    consignee: {
      codes: string[];
    };
    exempt: boolean;
  };
  location_types: {
    values: string[];
    confidence: string;
  };
  dock_access:
    | {
        value: string;
        confidence: string;
      }
    | {};
  forklift:
    | {
        value: string;
        confidence: string;
      }
    | {};
  status: string;
}
