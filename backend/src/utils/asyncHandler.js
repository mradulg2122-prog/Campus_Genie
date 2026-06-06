// ============================================================
// utils/asyncHandler.js — Wraps async route handlers to remove
// try/catch boilerplate. Passes any thrown error to next().
// ============================================================

/**
 * @param {Function} fn - Async express route handler
 * @returns {Function} Express middleware with automatic error forwarding
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
