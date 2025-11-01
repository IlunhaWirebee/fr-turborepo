import { atom } from 'recoil';

type AlertState = {
  text: string;
  show: boolean;
  textClassName?: string;
};

export const alertState = atom<AlertState>({
  key: 'alertState',
  default: {
    text: '',
    show: false,
    textClassName: '',
  },
});

export const paginationPageCount = atom<number>({
  key: 'paginationPageCount',
  default: 10,
});

export const getAQuoteLoginModalState = atom<boolean>({
  key: 'getAQuoteLoginModalState',
  default: false,
});

export const affiliateIdState = atom<string | null>({
  key: 'affiliateIdState',
  default: null,
});
export const verifyPhoneState = atom<{
  value: string | null;
  isLoaded: boolean;
} | null>({
  key: 'verifyPhoneState',
  default: {
    value: null,
    isLoaded: false,
  },
});
