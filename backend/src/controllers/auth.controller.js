// ============================================================
// controllers/auth.controller.js — Register, Login, Refresh, Logout
// ============================================================
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { AppError } from '../middleware/errorHandler.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import logger from '../config/logger.js';

// ── Helper: sign tokens ──────────────────────────────────────
const signAccessToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const signRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });

// ── Helper: send tokens in response + cookie ─────────────────
const sendTokenResponse = async (user, statusCode, res) => {
  const accessToken  = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  // Save refresh token to DB
  user.refreshToken = refreshToken;
  user.lastLoginAt  = new Date();
  await user.save({ validateBeforeSave: false });

  const cookieOptions = {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   30 * 24 * 60 * 60 * 1000, // 30 days
  };

  res.cookie('refreshToken', refreshToken, cookieOptions);

  return sendSuccess(res, statusCode, { accessToken, user: user.toPublicJSON() });
};

// ── POST /api/v1/auth/register ───────────────────────────────
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, university, major, yearOfStudy } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('Email already registered', 409, 'DUPLICATE_EMAIL'));
  }

  const user = await User.create({ name, email, password, university, major, yearOfStudy });
  logger.info(`New user registered: ${user.email}`, { requestId: req.requestId });

  await sendTokenResponse(user, 201, res);
});

// ── POST /api/v1/auth/login ──────────────────────────────────
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS'));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 403, 'ACCOUNT_DISABLED'));
  }

  logger.info(`User logged in: ${user.email}`, { requestId: req.requestId });
  await sendTokenResponse(user, 200, res);
});

// ── POST /api/v1/auth/refresh ────────────────────────────────
export const refreshToken = asyncHandler(async (req, res, next) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) {
    return next(new AppError('No refresh token provided', 401, 'NO_REFRESH_TOKEN'));
  }

  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  const user    = await User.findById(decoded.id).select('+refreshToken');

  if (!user || user.refreshToken !== token) {
    return next(new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN'));
  }

  const accessToken = signAccessToken(user._id);
  return sendSuccess(res, 200, { accessToken });
});

// ── POST /api/v1/auth/logout ─────────────────────────────────
export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'strict' });
  return sendSuccess(res, 200, null, 'Logged out successfully');
});

// ── GET /api/v1/auth/me ──────────────────────────────────────
export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, {
    user: req.user.toPublicJSON ? req.user.toPublicJSON() : req.user,
  });
});
