//PayAdditionalChargeButton
import { atom } from 'recoil';

type PayAdditionalChargeButtonState = {
  isLoading: boolean;
};

export const payAdditionalChargeButtonState = atom<PayAdditionalChargeButtonState>({
  key: 'payAdditionalChargeButtonState',
  default: {
    isLoading: false,
  },
});
