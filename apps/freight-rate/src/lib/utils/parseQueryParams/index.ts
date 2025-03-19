import { buildQueryParams } from '../buildQueryParams';

export const parseQueryParams = ({
  searchParams = {},
  filter = [],
  add = [],
}: {
  searchParams?: Record<string, string | string[] | number>;
  filter?: string[];
  add?: { key: string; value: string }[];
}) => {
  const _searchParams = new URLSearchParams(new URLSearchParams(buildQueryParams(searchParams)));

  for (const key of filter) {
    _searchParams.delete(key);
  }

  for (const { key, value } of add) {
    _searchParams.set(key, value);
  }

  return _searchParams.toString();
};
