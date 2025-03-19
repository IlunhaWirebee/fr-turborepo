import { atom } from 'recoil';

type UnitsState = {
  defaultUnits: string | undefined;
  isLoading: boolean;
};

export const unitsState = atom<UnitsState>({
  key: 'unitsState',
  default: {
    defaultUnits: 'in/lb',
    isLoading: false,
  },
});
