import { apiClient } from './apiClient';

export const qrService = {
  generateQr: (params: { purpose: string; permission_level: string; duration_minutes: number }) => {
    return apiClient.post<any>('/qr/generate-qr', params);
  },
  
  verifyQr: (token: string) => {
    return apiClient.post<any>(`/qr/verify-qr?token=${token}`, {});
  },
  
  revokeQr: (tokenId: string) => {
    return apiClient.post<any>(`/qr/revoke-qr/${tokenId}`, {});
  }
};
