// ============================================================
// middleware/validate.js — express-validator request validation
// ============================================================
import { validationResult } from 'express-validator';
import { AppError } from './errorHandler.js';

/**
 * Run after a chain of express-validator checks.
 * Returns a 422 with all validation errors if any fail.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => `${e.path}: ${e.msg}`).join(', ');
    return next(new AppError(messages, 422, 'VALIDATION_ERROR'));
  }
  next();
};
