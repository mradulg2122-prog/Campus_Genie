// ============================================================
// controllers/assignment.controller.js
// ============================================================
import * as assignmentService from '../services/assignment.service.js';
import { AppError } from '../middleware/errorHandler.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendPaginated } from '../utils/apiResponse.js';

export const getAssignments = asyncHandler(async (req, res) => {
  const result = await assignmentService.getAssignments(req.user._id, req.query);
  return sendPaginated(res, result.assignments, {
    page: result.page,
    limit: result.limit,
    total: result.total,
  });
});

export const getAssignmentById = asyncHandler(async (req, res, next) => {
  const assignment = await assignmentService.getAssignmentById(req.params.id, req.user._id);
  if (!assignment) return next(new AppError('Assignment not found', 404, 'ASSIGNMENT_NOT_FOUND'));
  return sendSuccess(res, 200, assignment);
});

export const createAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.createAssignment(req.user._id, req.body);
  return sendSuccess(res, 201, assignment, 'Assignment created');
});

export const updateAssignment = asyncHandler(async (req, res, next) => {
  const assignment = await assignmentService.updateAssignment(req.params.id, req.user._id, req.body);
  if (!assignment) return next(new AppError('Assignment not found', 404, 'ASSIGNMENT_NOT_FOUND'));
  return sendSuccess(res, 200, assignment, 'Assignment updated');
});

export const deleteAssignment = asyncHandler(async (req, res, next) => {
  const assignment = await assignmentService.deleteAssignment(req.params.id, req.user._id);
  if (!assignment) return next(new AppError('Assignment not found', 404, 'ASSIGNMENT_NOT_FOUND'));
  return sendSuccess(res, 200, null, 'Assignment deleted successfully');
});

export const getStats = asyncHandler(async (req, res) => {
  const stats = await assignmentService.getStats(req.user._id);
  return sendSuccess(res, 200, stats);
});
