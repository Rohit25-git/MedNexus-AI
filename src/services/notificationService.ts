import { apiClient } from './apiClient';

export const notificationService = {
  getNotifications: () => {
    return apiClient.get<any[]>('/notifications');
  },
  
  markRead: (notificationId: string) => {
    return apiClient.post<any>(`/notifications/${notificationId}/read`, {});
  }
};
