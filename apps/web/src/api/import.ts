import apiClient from './client';

export const importApi = {
  parseDistribution(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/import/distribution', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  confirmDistribution(items: any[]) {
    return apiClient.post('/import/distribution/confirm', { items });
  },
  parseStaffList(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/import/staff-list', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  confirmStaffList(items: any[]) {
    return apiClient.post('/import/staff-list/confirm', { items });
  },
};
