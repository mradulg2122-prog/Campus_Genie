// ============================================================
// middleware/pagination.js — Defensive pagination guard.
// Normalizes page/limit query params and enforces safe maximums
// to prevent memory exhaustion from huge limit values.
// ============================================================

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;
const DEFAULT_PAGE = 1;

/**
 * Normalizes req.query.page and req.query.limit to safe integers.
 * Attaches req.pagination = { page, limit, skip } for controllers.
 */
export function paginationGuard(req, _res, next) {
  const rawPage  = parseInt(req.query.page,  10);
  const rawLimit = parseInt(req.query.limit, 10);

  const page  = Number.isFinite(rawPage)  && rawPage  > 0 ? rawPage  : DEFAULT_PAGE;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(rawLimit, MAX_LIMIT)
    : DEFAULT_LIMIT;

  const skip = (page - 1) * limit;

  req.pagination = { page, limit, skip };

  // Overwrite query params with sanitized values so controllers
  // can read req.query.page / req.query.limit without re-validating.
  req.query.page  = page;
  req.query.limit = limit;

  next();
}
