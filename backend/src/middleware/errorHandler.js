// ============================================================
// middleware/errorHandler.js — Centralized error handling
// ============================================================
import logger from '../config/logger.js';

// ── Custom API Error class ───────────────────────────────────
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    this.details = details; // optional extra info (e.g. validation details)
    Error.captureStackTrace(this, this.constructor);
  }
}

// ── 404 Not Found handler ────────────────────────────────────
export function notFound(req, res, next) {
  next(new AppError(`Route ${req.originalUrl} not found`, 404, 'ROUTE_NOT_FOUND'));
}

// ── Global error handler ─────────────────────────────────────
// Must have 4 parameters for Express to recognise it as an error handler.
export function errorHandler(err, req, res, _next) {
  let { statusCode = 500, message, code = 'INTERNAL_ERROR', details } = err;

  // ── Mongoose CastError (invalid ObjectId) ─────────────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    code = 'INVALID_ID';
  }

  // ── Mongoose duplicate key error ──────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    statusCode = 409;
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    code = 'DUPLICATE_FIELD';
  }

  // ── Mongoose validation error ─────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
    code = 'VALIDATION_ERROR';
  }

  // ── JWT errors ────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
    code = 'INVALID_TOKEN';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
    code = 'TOKEN_EXPIRED';
  }

  // ── Multer errors ─────────────────────────────────────────
  if (err.name === 'MulterError') {
    statusCode = 400;
    code = 'UPLOAD_ERROR';
  }

  // ── SyntaxError from bad JSON body ───────────────────────
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON in request body';
    code = 'INVALID_JSON';
  }

  // ── Log server errors (≥500) with full context ───────────
  if (statusCode >= 500) {
    logger.error('Server error', {
      requestId: req.requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode,
      code,
      message,
      stack: err.stack,
      body: req.body,
      ip: req.ip,
    });
  } else if (process.env.NODE_ENV === 'development') {
    logger.warn(`[${req.method}] ${req.originalUrl} → ${statusCode} ${code}: ${message}`);
  }

  // ── Never leak stack traces in production ─────────────────
  const isDev = process.env.NODE_ENV === 'development';

  res.status(statusCode).json({
    success: false,
    code,
    message,
    ...(details && { details }),
    requestId: req.requestId || undefined,
    timestamp: new Date().toISOString(),
    ...(isDev && { stack: err.stack }),
  });
}
