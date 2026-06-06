// ============================================================
// middleware/timeout.js — Per-request timeout guard.
// If a request takes longer than REQUEST_TIMEOUT_MS, respond
// with 503 before Express hangs the connection forever.
// ============================================================

const DEFAULT_TIMEOUT_MS = parseInt(process.env.REQUEST_TIMEOUT_MS) || 30_000;

/**
 * @param {number} [ms] - Timeout in milliseconds (default 30s)
 */
export function timeout(ms = DEFAULT_TIMEOUT_MS) {
  return (req, res, next) => {
    const timer = setTimeout(() => {
      if (!res.headersSent) {
        res.status(503).json({
          success: false,
          code: 'REQUEST_TIMEOUT',
          message: 'The server took too long to respond. Please try again.',
          requestId: req.requestId,
          timestamp: new Date().toISOString(),
        });
      }
    }, ms);

    // Clear the timer when response finishes (success or error)
    res.on('finish', () => clearTimeout(timer));
    res.on('close', () => clearTimeout(timer));

    next();
  };
}
