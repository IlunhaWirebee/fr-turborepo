import { useRouter } from 'next/router';

export const getPaginationCount = () => {
  const count = Number(localStorage.getItem('count'));
  return count || 10;
};

export const usePaginationCount = () => {
  const router = useRouter();
  const count = Number(localStorage.getItem('count'));
  const perPage = Number(router.query.perPage);
  return {
    perPage: perPage || count || 10,
    setCount: (count: number) => localStorage.setItem('count', count.toString()),
  };
};
