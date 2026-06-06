// ============================================================
// controllers/note.controller.js — CRUD for student notes
// ============================================================
import Note from '../models/note.model.js';
import { AppError } from '../middleware/errorHandler.js';

// ── GET /api/v1/notes ────────────────────────────────────────
export const getNotes = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20, search, subject, tags, archived = false,
    } = req.query;

    const filter = {
      user: req.user._id,
      isArchived: archived === 'true',
    };

    if (search) {
      filter.$text = { $search: search };
    }
    if (subject) filter.subject = subject;
    if (tags) filter.tags = { $in: tags.split(',') };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [notes, total] = await Promise.all([
      Note.find(filter)
        .sort({ isPinned: -1, updatedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Note.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: notes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/v1/notes/:id ────────────────────────────────────
export const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return next(new AppError('Note not found', 404, 'NOTE_NOT_FOUND'));

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/v1/notes ───────────────────────────────────────
export const createNote = async (req, res, next) => {
  try {
    const { title, content, subject, tags, color, ocrContent } = req.body;

    const note = await Note.create({
      user: req.user._id,
      title,
      content,
      subject,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
      color,
      ocrContent,
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/v1/notes/:id ────────────────────────────────────
export const updateNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!note) return next(new AppError('Note not found', 404, 'NOTE_NOT_FOUND'));

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/v1/notes/:id ─────────────────────────────────
export const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) return next(new AppError('Note not found', 404, 'NOTE_NOT_FOUND'));

    res.status(200).json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
};
