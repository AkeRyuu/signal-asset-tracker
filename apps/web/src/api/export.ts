import apiClient from './client';

export const exportApi = {
  downloadXlsx(params?: Record<string, any>) {
    return apiClient.get('/export/xlsx', { params, responseType: 'blob' });
  },
  downloadDocx(params?: Record<string, any>) {
    return apiClient.get('/export/docx', { params, responseType: 'blob' });
  },
};

export function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}
