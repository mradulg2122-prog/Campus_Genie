// ============================================================
// services/chat.service.js — Chat & notes context client api
// ============================================================
import api from './api.js';

export const chatService = {
  /**
   * Send a chat message with history and optional note context
   * @param {string} message
   * @param {Array} history
   * @param {string} [selectedNoteId]
   */
  sendMessage: async (message, history = [], selectedNoteId = null) => {
    const res = await api.post('/chat/message', { message, history, selectedNoteId });
    return res.data;
  },

  /**
   * Get all study notes uploaded/managed for chat context
   */
  getNotes: async () => {
    const res = await api.get('/chat/notes');
    return res.data;
  },

  /**
   * Upload note by copy-paste or text file
   * Supports both JSON and multipart form data
   */
  uploadNote: async (data) => {
    if (data instanceof FormData) {
      const res = await api.post('/chat/upload-note', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return res.data;
    }
    const res = await api.post('/chat/upload-note', data);
    return res.data;
  },

  /**
   * Delete a study note from chat context
   * @param {string} id
   */
  deleteNote: async (id) => {
    const res = await api.delete(`/chat/notes/${id}`);
    return res.data;
  },
};
