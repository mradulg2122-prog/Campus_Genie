// ============================================================
// controllers/user.controller.js — User profile management
// ============================================================
import User from '../models/user.model.js';
import { AppError } from '../middleware/errorHandler.js';

// ── GET /api/v1/users/profile ────────────────────────────────
export const getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user.toPublicJSON ? req.user.toPublicJSON() : req.user,
  });
};

// ── PUT /api/v1/users/profile ────────────────────────────────
export const updateProfile = async (req, res, next) => {
  try {
    // Fields user is allowed to update
    const allowedFields = ['name', 'university', 'major', 'yearOfStudy', 'preferences'];
    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: user.toPublicJSON(),
      message: 'Profile updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/v1/users/change-password ───────────────────────
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return next(new AppError('Current password is incorrect', 401, 'WRONG_PASSWORD'));
    }

    if (newPassword.length < 8) {
      return next(new AppError('New password must be at least 8 characters', 400, 'WEAK_PASSWORD'));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in again.',
    });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/v1/users/account ─────────────────────────────
export const deleteAccount = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isActive: false });

    res.clearCookie('refreshToken');
    res.status(200).json({
      success: true,
      message: 'Account deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};
