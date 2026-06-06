// ============================================================
// routes/planner.routes.js — Study planner routes
// ============================================================
import { Router } from 'express';
import { getTasks, updateTask, deleteTask, generateAIPlan } from '../controllers/planner.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Protect all routing paths
router.use(protect);

// Endpoint routes
router.post('/generate', generateAIPlan);
router.get('/', getTasks);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
