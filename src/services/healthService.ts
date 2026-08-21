import { apiClient } from './apiClient';

export const healthService = {
  logDailyVitals: (vitalsData: any) => {
    return apiClient.post<any>('/health/daily-health', vitalsData);
  },
  
  getVitalsHistory: (patientId: string) => {
    return apiClient.get<any[]>(`/health/health-history?patient_id=${patientId}`);
  }
};
