export const buildQueryParams = (params: {
  [key: string]: string | number | boolean | null | Array<string | number> | undefined;
}) => {
  const searchParams = new URLSearchParams();
  Object.keys(params)
    .filter((key) => params[key])
    .forEach((key) => {
      if (Array.isArray(params[key])) {
        (params[key] as Array<string | number>)?.forEach((value) => {
          searchParams.append(key, `${value}`);
        });
      } else {
        searchParams.append(key, `${params[key]}`);
      }
    });

  return searchParams.toString();
};
