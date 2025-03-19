import { ApiService } from '@/lib/services';

export const fetcher = (url: string) => ApiService.get(url, { timeout: 60000 });
export const fetcherPOST = (url: string, data: Record<string, any>) =>
  ApiService.post(url, data, { timeout: 60000 });
export const fetcherMock = (mock: any) => (url: string) => ApiService.getMock(url, mock);
