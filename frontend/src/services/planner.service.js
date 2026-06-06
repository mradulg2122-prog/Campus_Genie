// ============================================================
// services/planner.service.js
// ============================================================
import api from './api.js';

export const plannerService = {
  /**
   * Get all scheduled study sessions
   */
  getAll: async (params = {}) => {
    const res = await api.get('/planner', { params });
    return res.data;
  },

  /**
   * Update study session attributes (e.g. toggle completion)
   */
  update: async (id, data) => {
    const res = await api.patch(`/planner/${id}`, data);
    return res.data;
  },

  /**
   * Delete study session block
   */
  delete: async (id) => {
    const res = await api.delete(`/planner/${id}`);
    return res.data;
  },

  /**
   * Generate study calendar sessions using AI Planner
   */
  generateAIPlan: async (data = {}) => {
    const res = await api.post('/planner/generate', data);
    return res.data;
  },
};
