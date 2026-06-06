// ============================================================
// services/ocr.service.js
// ============================================================
import api from './api.js';

export const ocrService = {
  extractText: async (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/ocr/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return res.data;
  },

  analyzeImage: async (file, analysisType = 'general') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('analysisType', analysisType);
    const res = await api.post('/ocr/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  scanAssignment: async (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/ocr/scan', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return res.data;
  },
};
