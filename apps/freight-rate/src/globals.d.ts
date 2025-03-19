import '@sanity/client';

declare module '@sanity/client' {
  interface SanityClient {
    /**
     * Override the fetch signature to accept a query string and a params object,
     * returning a Promise<T>. This bypasses the union overload issue.
     */
    fetch<T = any>(query: string, params?: Record<string, any>): Promise<T>;
  }
}

import '@sanity/client';

interface Window {
  gtag: (...args: any[]) => void;
  dataLayer: Record<string, any>;
}
