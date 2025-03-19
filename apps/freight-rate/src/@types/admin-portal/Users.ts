import { Auth0_UserProfileType } from '../main';

export interface AllUsersPaginationResponse {
  users: Auth0_UserProfileType[];
  search: string;
  limit: number;
  lastPage: number;
}
