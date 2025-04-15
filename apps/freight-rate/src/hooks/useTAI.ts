import { ShippingQuote, ShippingRequest, TerminalInfoRequest } from '@/@types/TAI';
import { ApiService } from '@/lib/services';
export const useTAI = () => {
  const getQuoteRate = async (body: ShippingRequest): Promise<ShippingQuote[]> => {
    const response = await ApiService.post('/api/getQuoteRate', body, { timeout: 120_000 });
    return response;
  };
  const getTerminalInfo = async (body: TerminalInfoRequest): Promise<any> => {
    const response = await ApiService.post('/api/getTerminalInfoFromTai', body);
    return response;
  };

  return { getQuoteRate, getTerminalInfo };
};
