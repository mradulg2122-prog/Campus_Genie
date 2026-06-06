// ============================================================
// routes/note.routes.js
// ============================================================
import { Router } from 'express';
import { getNotes, getNoteById, createNote, updateNote, deleteNote } from '../controllers/note.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.route('/').get(getNotes).post(createNote);
router.route('/:id').get(getNoteById).put(updateNote).delete(deleteNote);

export default router;
