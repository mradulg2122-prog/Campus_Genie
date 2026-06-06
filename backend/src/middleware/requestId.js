// ============================================================
// middleware/requestId.js — Attaches a unique X-Request-ID
// header to every request for end-to-end tracing.
// ============================================================
import { randomUUID } from 'crypto';

/**
 * Generates or propagates a request ID header.
 * Clients may send X-Request-ID; if not present we generate one.
 * The ID is also attached to res.locals for use in logs.
 */
export function requestId(req, res, next) {
  const id = req.headers['x-request-id'] || randomUUID();
  req.requestId = id;
  res.setHeader('X-Request-ID', id);
  next();
}
