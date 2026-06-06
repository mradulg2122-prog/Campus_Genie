// ============================================================
// controllers/planner.controller.js — Task planner sessions
// ============================================================
import PlannerSession from '../models/plannerSession.model.js';
import Assignment from '../models/assignment.model.js';
import { generateAIStudySchedule } from '../services/planner.service.js';
import { AppError } from '../middleware/errorHandler.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import logger from '../config/logger.js';

// ── GET /api/v1/planner ──────────────────────────────────────
export const getTasks = asyncHandler(async (req, res, next) => {
  const sessions = await PlannerSession.find({ user: req.user._id })
    .sort({ date: 1, startTime: 1 })
    .populate({
      path: 'assignment',
      select: 'title subject priority dueDate status'
    })
    .lean();

  return sendSuccess(res, 200, sessions, 'Study sessions retrieved successfully');
});

// ── POST /api/v1/planner/generate (Generate AI Study Plan) ────
export const generateAIPlan = asyncHandler(async (req, res, next) => {
  const { hoursPerDay = 2 } = req.body;

  // 1. Fetch active assignments to ensure we have data to plan
  const assignments = await Assignment.find({
    user: req.user._id,
    status: { $ne: 'completed' }
  }).lean();

  if (assignments.length === 0) {
    return next(new AppError('You have no active assignments. Add some assignments in the Kanban Workspace first!', 400, 'NO_ASSIGNMENTS'));
  }

  try {
    // 2. Call AI Service to distribute hours into study blocks
    const studyBlocks = await generateAIStudySchedule(req.user._id, hoursPerDay);

    // 3. Purge existing incomplete study sessions
    await PlannerSession.deleteMany({ user: req.user._id, completed: false });

    // 4. Map and save new sessions
    const sessionsToInsert = [];
    const assignmentMap = new Map(assignments.map(a => [a.title.toLowerCase().trim(), a._id]));

    for (const block of studyBlocks) {
      const titleClean = (block.assignmentTitle || '').toLowerCase().trim();
      let assignmentId = assignmentMap.get(titleClean);

      // Fallback: search for subtitle/partial matches if exact match failed
      if (!assignmentId) {
        for (const [titleStr, id] of assignmentMap.entries()) {
          if (titleStr.includes(titleClean) || titleClean.includes(titleStr)) {
            assignmentId = id;
            break;
          }
        }
      }

      // If still no assignment matched, bind to the first active assignment as safety default
      if (!assignmentId && assignments.length > 0) {
        assignmentId = assignments[0]._id;
      }

      if (assignmentId) {
        sessionsToInsert.push({
          user: req.user._id,
          assignment: assignmentId,
          title: block.title,
          date: new Date(block.date),
          startTime: block.startTime,
          endTime: block.endTime,
          durationHours: block.durationHours || 1,
          priority: ['low', 'medium', 'high', 'urgent'].includes(block.priority)
            ? block.priority
            : 'medium',
          completed: false
        });
      }
    }

    if (sessionsToInsert.length === 0) {
      return next(new AppError('Failed to map generated study sessions to your assignments.', 422, 'MAPPING_FAILED'));
    }

    const insertedSessions = await PlannerSession.insertMany(sessionsToInsert);

    logger.info(`AI Planner: Saved ${insertedSessions.length} new study sessions for user ${req.user._id}`);
    return sendSuccess(res, 201, insertedSessions, 'AI study plan generated successfully');
  } catch (error) {
    logger.error('Failed to generate AI planner schedule: %s', error.message);
    return next(new AppError(`AI Plan generation failed: ${error.message}`, 422, 'PLANNER_GENERATION_FAILED'));
  }
});

// ── PATCH /api/v1/planner/:id (Toggle complete or update details) ──
export const updateTask = asyncHandler(async (req, res, next) => {
  const session = await PlannerSession.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  ).populate({
    path: 'assignment',
    select: 'title subject priority dueDate status'
  });

  if (!session) {
    return next(new AppError('Study session not found or access denied.', 404, 'SESSION_NOT_FOUND'));
  }

  return sendSuccess(res, 200, session, 'Study session updated successfully');
});

// ── DELETE /api/v1/planner/:id (Delete session block) ──────────
export const deleteTask = asyncHandler(async (req, res, next) => {
  const session = await PlannerSession.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });

  if (!session) {
    return next(new AppError('Study session not found or access denied.', 404, 'SESSION_NOT_FOUND'));
  }

  return sendSuccess(res, 200, null, 'Study session deleted successfully');
});
