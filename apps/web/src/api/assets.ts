import apiClient from './client';

export const assetsApi = {
  getAll(params?: Record<string, any>) {
    return apiClient.get('/assets', { params });
  },
  getOne(id: string) {
    return apiClient.get(`/assets/${id}`);
  },
  create(data: any) {
    return apiClient.post('/assets', data);
  },
  update(id: string, data: any) {
    return apiClient.patch(`/assets/${id}`, data);
  },
  delete(id: string) {
    return apiClient.delete(`/assets/${id}`);
  },
  assign(id: string, data: any) {
    return apiClient.post(`/assets/${id}/assign`, data);
  },
  unassign(id: string) {
    return apiClient.post(`/assets/${id}/unassign`);
  },
  getByStaff(staffId: string) {
    return apiClient.get(`/assets/by-staff/${staffId}`);
  },
  getByPosition(positionId: string) {
    return apiClient.get(`/assets/by-position/${positionId}`);
  },
};
