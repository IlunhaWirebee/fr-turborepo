import { paginationPageCount } from '@/states';
import { useEffect } from 'react';
import { useSetRecoilState } from 'recoil';
import { useLocalStorage } from './useLocalStorage';

const DEFAULT_ITEMS_PER_PAGE = 10;

export const useGetPaginationPagesCount = () => {
  const setPagesCount = useSetRecoilState(paginationPageCount);
  const { getItem } = useLocalStorage();

  useEffect(() => {
    const savedPagesCount = getItem('paginationItemsPerPage');
    setPagesCount(savedPagesCount ? parseInt(savedPagesCount) : DEFAULT_ITEMS_PER_PAGE);
  }, []);
};
export const useSetPaginationPagesCount = () => {
  const setPagesCount = useSetRecoilState(paginationPageCount);
  const setPaginationPagesCount = (value: number) => {
    localStorage.setItem('paginationItemsPerPage', value.toString());
    setPagesCount(value);
  };
  return { setPaginationPagesCount };
};
