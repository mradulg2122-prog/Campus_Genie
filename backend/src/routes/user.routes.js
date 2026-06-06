// ============================================================
// routes/user.routes.js
// ============================================================
import { Router } from 'express';
import { getProfile, updateProfile, changePassword, deleteAccount } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// All user routes require authentication
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.delete('/account', deleteAccount);

export default router;
