// ============================================================
// models/note.model.js — Student notes with OCR content
// ============================================================
import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
      maxlength: [200, 'Title must not exceed 200 characters'],
    },
    content: {
      type: String,
      default: '',
    },
    // OCR extracted content from images
    ocrContent: {
      type: String,
      default: null,
    },
    // AI-generated summary
    aiSummary: {
      type: String,
      default: null,
    },
    // Tags for organization
    tags: {
      type: [String],
      default: [],
    },
    subject: {
      type: String,
      trim: true,
      default: null,
    },
    // Attached file info (stored in memory, not disk)
    attachments: [
      {
        originalName: String,
        mimeType: String,
        size: Number,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    isPinned: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: '#6366f1', // Indigo default
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ── Indexes ──────────────────────────────────────────────────
noteSchema.index({ user: 1, createdAt: -1 });
noteSchema.index({ user: 1, tags: 1 });
noteSchema.index({ user: 1, subject: 1 });
noteSchema.index({ title: 'text', content: 'text', ocrContent: 'text' });

const Note = mongoose.model('Note', noteSchema);
export default Note;
