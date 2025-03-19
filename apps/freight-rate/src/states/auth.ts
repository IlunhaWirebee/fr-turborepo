import { atom } from 'recoil';

type AuthState = {
  expiredAt: number | null;
};

export const authState = atom<AuthState>({
  key: 'authState',
  default: {
    expiredAt: null,
  },
});
