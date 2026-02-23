import apiClient from './client';

export const categoriesApi = {
  getAll() {
    return apiClient.get('/categories');
  },
  getTree() {
    return apiClient.get('/categories/tree');
  },
  create(data: any) {
    return apiClient.post('/categories', data);
  },
  update(id: string, data: any) {
    return apiClient.patch(`/categories/${id}`, data);
  },
  delete(id: string) {
    return apiClient.delete(`/categories/${id}`);
  },
};
