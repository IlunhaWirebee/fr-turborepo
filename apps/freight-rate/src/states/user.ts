import { User } from '@/@types/main';
import { atom } from 'recoil';

type UserState = {
  user: User | null;
  isLoading: boolean;
};

export const userState = atom<UserState>({
  key: 'userState',
  default: {
    user: null,
    isLoading: true,
  },
});

export const isUserDataEnrichedInSalesIq = atom<boolean>({
  key: 'isUserDataEnrichedInSalesIq',
  default: false,
});
