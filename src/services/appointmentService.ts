import { apiClient } from './apiClient';

export const appointmentService = {
  createAppointment: (appointmentData: any) => {
    return apiClient.post<any>('/appointments', appointmentData);
  },
  
  getAppointments: () => {
    return apiClient.get<any[]>('/appointments');
  },
  
  updateAppointment: (appointmentId: string, updates: any) => {
    return apiClient.put<any>(`/appointments/${appointmentId}`, updates);
  }
};
