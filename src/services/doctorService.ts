import { apiClient } from './apiClient';

export const doctorService = {
  connectDoctor: (doctorId: string, accessLevel: string = 'full') => {
    return apiClient.post<any>(`/doctors/connect-doctor?doctor_id=${doctorId}&access_level=${accessLevel}`, {});
  },
  
  getTrustedDoctors: () => {
    return apiClient.get<any[]>('/doctors/trusted');
  },
  
  removeDoctor: (doctorId: string) => {
    return apiClient.delete<any>(`/doctors/remove/${doctorId}`);
  }
};
