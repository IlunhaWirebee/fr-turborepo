import { Auth0_UserProfileType } from '@/@types/main';
import { User } from '@/server/db/schema';

export interface AllUsersPaginationResponse {
  users: Auth0_UserProfileType[];
  internalUsers: User[];
  search: string;
  limit: number;
  lastPage: number;
}
