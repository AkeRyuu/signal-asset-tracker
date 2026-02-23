import apiClient from './client';

export const tagsApi = {
  getAll() {
    return apiClient.get('/tags');
  },
  create(data: any) {
    return apiClient.post('/tags', data);
  },
  delete(id: string) {
    return apiClient.delete(`/tags/${id}`);
  },
};
