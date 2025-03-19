import { ERROR, WARNING } from '@/constants/logs';
import { ApiService } from '.';

export const logErrorToMyService = async (name: string, error: any) => {
  ApiService.post('/api/v2/post/collectLogs', {
    name,
    body: error,
    type: ERROR,
  }).catch((e) => {});
};
export const logWarningToMyService = async (name: string, error: any) => {
  ApiService.post('/api/v2/post/collectLogs', {
    name,
    body: error,
    type: WARNING,
  }).catch((e) => {});
};
