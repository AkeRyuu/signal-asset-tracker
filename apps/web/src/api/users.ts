import apiClient from './client';

export const usersApi = {
  getAll() {
    return apiClient.get('/users');
  },
  create(data: any) {
    return apiClient.post('/users', data);
  },
  update(id: string, data: any) {
    return apiClient.patch(`/users/${id}`, data);
  },
  delete(id: string) {
    return apiClient.delete(`/users/${id}`);
  },
};
