import apiClient from './client';

export const staffApi = {
  getAll(params?: { search?: string; page?: number; limit?: number }) {
    return apiClient.get('/staff', { params });
  },
  getOne(id: string) {
    return apiClient.get(`/staff/${id}`);
  },
  create(data: any) {
    return apiClient.post('/staff', data);
  },
  update(id: string, data: any) {
    return apiClient.patch(`/staff/${id}`, data);
  },
  delete(id: string) {
    return apiClient.delete(`/staff/${id}`);
  },
};
