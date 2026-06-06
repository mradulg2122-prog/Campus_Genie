// ============================================================
// services/assignment.service.js — API client methods
// ============================================================
import api from './api.js';

export const assignmentService = {
  /**
   * Get all assignments with optional query parameters
   */
  getAll: async (params = {}) => {
    const res = await api.get('/assignments', { params });
    return res.data;
  },

  /**
   * Get assignment aggregation statistics
   */
  getStats: async () => {
    const res = await api.get('/assignments/stats');
    return res.data;
  },

  /**
   * Create a new assignment
   */
  create: async (data) => {
    const res = await api.post('/assignments', data);
    return res.data;
  },

  /**
   * Update an existing assignment by ID
   */
  update: async (id, data) => {
    const res = await api.put(`/assignments/${id}`, data);
    return res.data;
  },

  /**
   * Delete an assignment by ID
   */
  delete: async (id) => {
    const res = await api.delete(`/assignments/${id}`);
    return res.data;
  },
};
