// ============================================================
// controllers/chat.controller.js — Note & chat handlers
// ============================================================
import Note from '../models/note.model.js';
import { processChatMessage } from '../services/chat.service.js';
import { AppError } from '../middleware/errorHandler.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import logger from '../config/logger.js';

// ── POST /api/v1/chat/message ─────────────────────────────────
export const handleMessage = asyncHandler(async (req, res, next) => {
  const { message, history = [], selectedNoteId = null } = req.body;

  if (!message?.trim()) {
    return next(new AppError('Message is required', 400, 'NO_MESSAGE'));
  }

  if (message.length > 4000) {
    return next(new AppError('Message exceeds maximum limit of 4000 characters.', 400, 'MESSAGE_TOO_LONG'));
  }

  try {
    const reply = await processChatMessage(req.user._id, message, history, selectedNoteId);

    return sendSuccess(res, 200, {
      reply,
      role: 'assistant',
      timestamp: new Date().toISOString()
    }, 'Message processed successfully');
  } catch (error) {
    logger.error('Chat controller failed: %s', error.message);
    return next(new AppError(`Chat processing error: ${error.message}`, 422, 'CHAT_ERROR'));
  }
});

// ── POST /api/v1/chat/upload-note ─────────────────────────────
export const uploadNote = asyncHandler(async (req, res, next) => {
  let title = req.body.title || 'Untitled Note';
  let content = req.body.content || '';

  // Handle file uploads (text files only)
  if (req.file) {
    // Check extension / file type
    const isTextFile = req.file.mimetype === 'text/plain' || req.file.originalname.endsWith('.txt');
    if (!isTextFile) {
      return next(new AppError('Only standard .txt text files are supported.', 415, 'UNSUPPORTED_MEDIA_TYPE'));
    }
    
    content = req.file.buffer.toString('utf-8');
    title = req.body.title || req.file.originalname.replace(/\.[^/.]+$/, '');
  }

  if (!content.trim()) {
    return next(new AppError('Note content cannot be empty.', 400, 'EMPTY_NOTE'));
  }

  if (content.length > 20000) {
    return next(new AppError('Note content exceeds maximum limit of 20000 characters.', 400, 'NOTE_TOO_LONG'));
  }

  const note = await Note.create({
    user: req.user._id,
    title: title.trim(),
    content: content.trim(),
    subject: req.body.subject || 'General'
  });

  logger.info(`Chat System: Note "${note.title}" created for user ${req.user._id}`);
  return sendSuccess(res, 201, note, 'Note created and attached successfully');
});

// ── GET /api/v1/chat/notes ────────────────────────────────────
export const getNotes = asyncHandler(async (req, res, next) => {
  const notes = await Note.find({ user: req.user._id })
    .select('title content subject createdAt')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, 200, notes, 'Notes retrieved successfully');
});

// ── DELETE /api/v1/chat/notes/:id ─────────────────────────────
export const deleteNote = asyncHandler(async (req, res, next) => {
  const note = await Note.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });

  if (!note) {
    return next(new AppError('Note not found or access denied.', 404, 'NOTE_NOT_FOUND'));
  }

  logger.info(`Chat System: Note "${note.title}" deleted by user ${req.user._id}`);
  return sendSuccess(res, 200, null, 'Note deleted successfully');
});
