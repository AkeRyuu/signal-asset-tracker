import apiClient from './client';

export const auditApi = {
  getAll(params?: Record<string, any>) {
    return apiClient.get('/audit', { params });
  },
  getByEntity(entityType: string, entityId: string) {
    return apiClient.get('/audit/entity', { params: { entityType, entityId } });
  },
};
