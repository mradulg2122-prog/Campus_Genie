// ============================================================
// services/note.service.js
// ============================================================
import api from './api.js';

export const noteService = {
  getAll: async (params = {}) => {
    const res = await api.get('/notes', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/notes/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/notes', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/notes/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/notes/${id}`);
    return res.data;
  },
};
