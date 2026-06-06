// ============================================================
// models/planner.model.js — Academic task planner
// ============================================================
import mongoose from 'mongoose';

const plannerTaskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Title must not exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description must not exceed 2000 characters'],
    },
    subject: {
      type: String,
      trim: true,
      default: null,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'done', 'cancelled'],
      default: 'todo',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    estimatedMinutes: {
      type: Number,
      min: 0,
      default: null,
    },
    actualMinutes: {
      type: Number,
      min: 0,
      default: null,
    },
    // AI-suggested subtasks
    subtasks: [
      {
        title: { type: String, required: true },
        isDone: { type: Boolean, default: false },
        order: { type: Number, default: 0 },
      },
    ],
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringPattern: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', null],
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ── Indexes ──────────────────────────────────────────────────
plannerTaskSchema.index({ user: 1, dueDate: 1 });
plannerTaskSchema.index({ user: 1, status: 1, priority: -1 });
plannerTaskSchema.index({ user: 1, createdAt: -1 });

// ── Pre-save: set completedAt when status becomes done ───────
plannerTaskSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === 'done' && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

const PlannerTask = mongoose.model('PlannerTask', plannerTaskSchema);
export default PlannerTask;
