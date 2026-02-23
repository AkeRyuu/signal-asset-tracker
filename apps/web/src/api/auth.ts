import apiClient from './client';

export const authApi = {
  login(login: string, password: string) {
    return apiClient.post<{ accessToken: string }>('/auth/login', { login, password });
  },
  getProfile() {
    return apiClient.get<{ id: string; login: string; role: string; displayName: string }>('/auth/profile');
  },
};
