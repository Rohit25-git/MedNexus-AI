import { apiClient } from './apiClient';

export const patientService = {
  uploadReport: (formData: FormData) => {
    return apiClient.post<any>('/reports/upload-report', formData);
  },
  
  getReports: (patientId: string) => {
    return apiClient.get<any[]>(`/reports?patient_id=${patientId}`);
  },
  
  deleteReport: (reportId: string) => {
    return apiClient.delete<void>(`/reports/${reportId}`);
  }
};
