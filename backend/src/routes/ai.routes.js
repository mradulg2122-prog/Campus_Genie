// ============================================================
// routes/ai.routes.js
// ============================================================
import { Router } from 'express';
import { body } from 'express-validator';
import { chat, summarize, explain } from '../controllers/ai.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.post(
  '/chat',
  [body('message').notEmpty().withMessage('Message is required')],
  validate,
  chat
);

router.post(
  '/summarize',
  [body('text').notEmpty().withMessage('Text is required')],
  validate,
  summarize
);

router.post(
  '/explain',
  [body('concept').notEmpty().withMessage('Concept is required')],
  validate,
  explain
);

export default router;
