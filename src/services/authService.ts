import { apiClient } from './apiClient';

export const authService = {
  login: async (credentials: any) => {
    const formData = new FormData();
    formData.append('username', credentials.email);
    formData.append('password', credentials.password);
    
    const data = await apiClient.post<any>('/auth/login', formData);
    if (data.access_token) {
      localStorage.setItem('mednexus_token', data.access_token);
    }
    return data;
  },
  
  register: (userData: any) => {
    return apiClient.post<any>('/auth/register', userData);
  },
  
  logout: () => {
    localStorage.removeItem('mednexus_token');
    return Promise.resolve();
  },
  
  getProfile: () => {
    return apiClient.get<any>('/auth/profile');
  }
};
