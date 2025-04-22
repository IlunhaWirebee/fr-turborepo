import { ShipmentsResponse } from '@/@types/Shipments';

export interface ShipmentPaginationResponse {
  data: ShipmentsResponse[];
  searchParams: any;
  1;
  lastPage: number;
  page: number;
  perPage: number;
}
