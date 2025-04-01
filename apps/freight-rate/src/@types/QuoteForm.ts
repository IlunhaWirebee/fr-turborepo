export interface PalletDimensions {
  length: number;
  width: number;
}

export interface Dimensions {
  length: number;
  width: number;
  height: number;
  weight: number;
  quantity: number;
}
export interface SelectItem {
  value: string;
  label: string;
}

export interface SmartyAddressResponse {
  delivery_line_1: string;
  last_line: string;
  components: {
    primary_number: string;
    street_name: string;
    street_postdirection: string;
    street_suffix: string;
    secondary_designator: string;
    city_name: string;
    default_city_name: string;
    state_abbreviation: string;
    zipcode: string;
    plus4_code: string;
    delivery_point: string;
    delivery_point_check_digit: string;
  };
  metadata: {
    record_type: string;
    zip_type: string;
    county_fips: string;
    county_name: string;
    carrier_route: string;
    congressional_district: string;
    rdi: string;
    elot_sequence: string;
    elot_sort: string;
    latitude: number;
    longitude: number;
    precision: string;
    time_zone: string;
    utc_offset: number;
    dst: boolean;
  };
  analysis: {
    dpv_match_code: string;
    dpv_footnotes: string;
    dpv_cmra: string;
    dpv_vacant: string;
    dpv_no_stat: string;
    active: string;
  };
}
export enum ShipmentCreationLoadingType {
  ShipmentCreation = 'shipmentCreation',
  PaymentIntentCreation = 'paymentIntentCreation',
  ShipmentLoadingMoreThan60s = 'shipmentLoadingMoreThan60s',
  Error = 'error',
  ThreeDSecureError = '3dsError',
}
