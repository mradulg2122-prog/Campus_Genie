// ============================================================
// services/ai.service.js
// ============================================================
import api from './api.js';

export const aiService = {
  chat: async (message, history = []) => {
    const res = await api.post('/ai/chat', { message, history });
    return res.data;
  },

  summarize: async (text, style = 'bullet') => {
    const res = await api.post('/ai/summarize', { text, style });
    return res.data;
  },

  explain: async (concept, level = 'intermediate') => {
    const res = await api.post('/ai/explain', { concept, level });
    return res.data;
  },
};
