import { Auth0_UserProfileType } from '@/@types/main';

export interface AllUsersPaginationResponse {
  users: Auth0_UserProfileType[];
  search: string;
  limit: number;
  lastPage: number;
}
