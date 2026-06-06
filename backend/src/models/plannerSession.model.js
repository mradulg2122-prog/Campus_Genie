// ============================================================
// models/plannerSession.model.js — Study session blocks
// ============================================================
import mongoose from 'mongoose';

const plannerSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      maxlength: [200, 'Title must not exceed 200 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Session date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'], // e.g. "14:00"
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'], // e.g. "15:30"
    },
    durationHours: {
      type: Number,
      required: true,
      min: [0.1, 'Duration cannot be less than 0.1 hours'],
      default: 1.0,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes
plannerSessionSchema.index({ user: 1, date: 1, startTime: 1 });

const PlannerSession = mongoose.model('PlannerSession', plannerSessionSchema);
export default PlannerSession;
