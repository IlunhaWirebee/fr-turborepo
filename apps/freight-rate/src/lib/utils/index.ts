export * from './cn';
export * from './buildQueryParams';
export * from './parseQueryParams';

export function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
