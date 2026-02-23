import apiClient from './client';

export const positionsApi = {
  getAll(params?: { search?: string; page?: number; limit?: number }) {
    return apiClient.get('/positions', { params });
  },
  getOne(id: string) {
    return apiClient.get(`/positions/${id}`);
  },
  create(data: any) {
    return apiClient.post('/positions', data);
  },
  update(id: string, data: any) {
    return apiClient.patch(`/positions/${id}`, data);
  },
  delete(id: string) {
    return apiClient.delete(`/positions/${id}`);
  },
};
