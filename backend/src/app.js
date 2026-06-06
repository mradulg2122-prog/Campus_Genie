// ============================================================
// app.js — Express application factory.
// All middleware, routing, and error handling registered here.
// ============================================================
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';

import logger from './config/logger.js';
import { corsOptions } from './config/cors.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requestId } from './middleware/requestId.js';
import { timeout } from './middleware/timeout.js';
import { paginationGuard } from './middleware/pagination.js';

// ── Route imports ────────────────────────────────────────────
import authRoutes      from './routes/auth.routes.js';
import userRoutes      from './routes/user.routes.js';
import ocrRoutes       from './routes/ocr.routes.js';
import aiRoutes        from './routes/ai.routes.js';
import plannerRoutes   from './routes/planner.routes.js';
import noteRoutes      from './routes/note.routes.js';
import assignmentRoutes from './routes/assignment.routes.js';
import chatRoutes      from './routes/chat.routes.js';

const app = express();

// ============================================================
// TRUST PROXY — required when behind nginx / Render / Railway
// ============================================================
app.set('trust proxy', 1);

// ============================================================
// SECURITY MIDDLEWARE
// ============================================================

// Attach a unique X-Request-ID to every request (before anything else)
app.use(requestId);

// Hardened Helmet with explicit CSP
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc:  ["'self'"],
        styleSrc:   ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc:    ["'self'", 'https://fonts.gstatic.com'],
        imgSrc:     ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
        frameSrc:   ["'none'"],
        objectSrc:  ["'none'"],
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
    hsts: process.env.NODE_ENV === 'production'
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
  })
);

// CORS
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// ── Rate Limiting ─────────────────────────────────────────────

// Global API limiter
const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  message: {
    success: false,
    code: 'RATE_LIMITED',
    message: 'Too many requests from this IP. Please try again later.',
  },
  skip: (req) => process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'development',
});

// Strict auth route limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  message: {
    success: false,
    code: 'AUTH_RATE_LIMITED',
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
  skip: (req) => process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'development',
});

// AI endpoint limiter (expensive operations)
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    code: 'AI_RATE_LIMITED',
    message: 'Too many AI requests. Please wait a moment.',
  },
  skip: (req) => process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'development',
});

app.use('/api', globalLimiter);

// ============================================================
// REQUEST PARSING + COMPRESSION
// ============================================================
app.use(express.json({ limit: '10mb', strict: true }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Compress responses > 1KB
app.use(
  compression({
    filter: (req, res) => {
      if (req.headers['x-no-compression']) return false;
      return compression.filter(req, res);
    },
    threshold: 1024,
  })
);

// ============================================================
// DATA SANITIZATION
// ============================================================
// Against NoSQL query injection (strips $ and . from keys)
app.use(mongoSanitize({ replaceWith: '_' }));

// Against HTTP Parameter Pollution
app.use(
  hpp({
    whitelist: ['sort', 'fields', 'page', 'limit', 'tags', 'status', 'priority'],
  })
);

// ============================================================
// REQUEST TIMEOUT
// ============================================================
// All routes get a 30-second timeout guard
app.use(timeout(parseInt(process.env.REQUEST_TIMEOUT_MS) || 30_000));

// ============================================================
// LOGGING
// ============================================================
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  // Structured request logging in production
  app.use(
    morgan(
      ':method :url :status :res[content-length] - :response-time ms — :req[x-request-id]',
      { stream: { write: (msg) => logger.http(msg.trim()) } }
    )
  );
}

// ============================================================
// HEALTH CHECK — before auth/rate limiting
// ============================================================
app.get('/health', (req, res) => {
  const uptime = process.uptime();
  const memMB  = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

  res.status(200).json({
    success: true,
    status: 'healthy',
    message: 'CampusGenie API is running 🎓',
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    version: '1.0.0',
    uptime: `${Math.floor(uptime / 60)}m ${Math.floor(uptime % 60)}s`,
    memory: { heapUsedMB: memMB },
  });
});

// ============================================================
// API ROUTES — Versioned under /api/v1
// ============================================================
const API = '/api/v1';

app.use(`${API}/auth`,        authLimiter, authRoutes);
app.use(`${API}/users`,       userRoutes);
app.use(`${API}/ocr`,         ocrRoutes);
app.use(`${API}/ai`,          aiLimiter, aiRoutes);
app.use(`${API}/chat`,        aiLimiter, chatRoutes);
app.use(`${API}/planner`,     paginationGuard, plannerRoutes);
app.use(`${API}/notes`,       paginationGuard, noteRoutes);
app.use(`${API}/assignments`, paginationGuard, assignmentRoutes);

// ============================================================
// ERROR HANDLING (must be last)
// ============================================================
app.use(notFound);
app.use(errorHandler);

export default app;
