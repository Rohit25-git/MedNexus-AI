import { apiClient } from './apiClient';

export const hospitalService = {
  getHospitalProfile: (hospitalId: string) => {
    return apiClient.get<any>(`/hospitals/${hospitalId}`);
  },
  
  admitPatient: (admissionsData: any) => {
    return apiClient.post<any>('/hospital/admit', admissionsData);
  }
};
