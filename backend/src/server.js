// ============================================================
// server.js — Entry point. Boots HTTP server only.
// ============================================================
import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { connectDB, disconnectDB } from './config/database.js';
import { validateEnv } from './config/envValidator.js';
import logger from './config/logger.js';

// ── 1. Validate environment on startup ───────────────────────
validateEnv();

const PORT = parseInt(process.env.PORT) || 5000;

// ── 2. Boot sequence ─────────────────────────────────────────
async function startServer() {
  try {
    // Connect to MongoDB before listening
    await connectDB();

    const server = http.createServer(app);

    // Set server-level timeouts to complement per-request timeout middleware
    server.timeout      = 60_000; // 60s hard server timeout
    server.keepAliveTimeout = 65_000;
    server.headersTimeout   = 66_000;

    server.listen(PORT, () => {
      logger.info(`🚀 CampusGenie API running on port ${PORT}`);
      logger.info(`📍 Environment  : ${process.env.NODE_ENV}`);
      logger.info(`🌐 CORS origin  : ${process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
      logger.info(`⏱  Timeout      : ${process.env.REQUEST_TIMEOUT_MS || 30_000}ms`);
    });

    // ── Graceful shutdown ───────────────────────────────────
    let isShuttingDown = false;

    const shutdown = async (signal) => {
      if (isShuttingDown) return;
      isShuttingDown = true;

      logger.info(`${signal} received — starting graceful shutdown`);

      // Stop accepting new connections
      server.close(async () => {
        logger.info('HTTP server closed. Draining remaining requests...');
        try {
          await disconnectDB();
          logger.info('MongoDB disconnected. Shutdown complete.');
          process.exit(0);
        } catch (err) {
          logger.error('Error during shutdown:', err);
          process.exit(1);
        }
      });

      // Force exit after 15s if shutdown hangs
      setTimeout(() => {
        logger.error('Forced shutdown after 15s timeout');
        process.exit(1);
      }, 15_000).unref();
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));

    // ── Process-level safety nets ───────────────────────────
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Promise Rejection', {
        reason: String(reason),
        promise: String(promise),
      });
      // Give logger time to flush before exiting
      setTimeout(() => shutdown('unhandledRejection'), 500);
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception — process must restart', {
        message: error.message,
        stack: error.stack,
      });
      // uncaughtException is unrecoverable — exit immediately
      shutdown('uncaughtException');
    });

    return server;
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
