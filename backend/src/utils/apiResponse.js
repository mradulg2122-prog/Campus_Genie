// ============================================================
// utils/apiResponse.js — Standardized API response helpers
// Ensures every endpoint returns a consistent JSON envelope.
// ============================================================

/**
 * Send a success response.
 * @param {Response} res - Express response object
 * @param {number} statusCode - HTTP status code (default 200)
 * @param {*} data - Payload to include under the "data" key
 * @param {string} [message] - Optional human-readable message
 * @param {Object} [meta] - Optional metadata (pagination, etc.)
 */
export const sendSuccess = (res, statusCode = 200, data = null, message = 'Success', meta = null) => {
  const body = {
    success: true,
    message,
    ...(data !== null && { data }),
    ...(meta && { meta }),
    requestId: res.getHeader('X-Request-ID') || undefined,
    timestamp: new Date().toISOString(),
  };
  return res.status(statusCode).json(body);
};

/**
 * Send an error response (prefer AppError + errorHandler middleware instead).
 * Use this only when you need inline error sending without throwing.
 */
export const sendError = (res, statusCode = 500, message = 'Internal server error', code = 'INTERNAL_ERROR') => {
  return res.status(statusCode).json({
    success: false,
    code,
    message,
    requestId: res.getHeader('X-Request-ID') || undefined,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Send a paginated success response.
 */
export const sendPaginated = (res, data, { page, limit, total }) => {
  return sendSuccess(res, 200, data, 'Success', {
    page: Number(page),
    limit: Number(limit),
    total: Number(total),
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPrevPage: page > 1,
  });
};
