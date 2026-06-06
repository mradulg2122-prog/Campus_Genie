// ============================================================
// middleware/auth.js — JWT authentication middleware
// ============================================================
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';
import User from '../models/user.model.js';

// ── Protect route (must be logged in) ───────────────────────
export const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Get token from header or cookie
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new AppError('You are not logged in. Please log in to access this resource.', 401, 'NOT_AUTHENTICATED'));
    }

    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Check if user still exists
    const user = await User.findById(decoded.id).select('-password -refreshToken');
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401, 'USER_NOT_FOUND'));
    }

    // 4. Check if user changed password after token was issued
    if (user.passwordChangedAt) {
      const changedAt = parseInt(user.passwordChangedAt.getTime() / 1000, 10);
      if (decoded.iat < changedAt) {
        return next(new AppError('Password was recently changed. Please log in again.', 401, 'PASSWORD_CHANGED'));
      }
    }

    // 5. Grant access
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

// ── Restrict to specific roles ───────────────────────────────
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403, 'FORBIDDEN'));
    }
    next();
  };
};
