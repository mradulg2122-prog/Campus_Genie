// ============================================================
// routes/chat.routes.js — Chat and note context routing
// ============================================================
import { Router } from 'express';
import multer from 'multer';
import { handleMessage, uploadNote, getNotes, deleteNote } from '../controllers/chat.controller.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Protect all chat endpoints
router.use(protect);

// Configure a memory storage multer instance for text file uploads (max 2MB)
const storage = multer.memoryStorage();
const uploadChatNote = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    const isText = file.mimetype === 'text/plain' || file.originalname.endsWith('.txt');
    if (isText) {
      cb(null, true);
    } else {
      cb(new AppError('Only .txt files are supported.', 415, 'UNSUPPORTED_MEDIA_TYPE'), false);
    }
  }
}).single('file');

// Middleware wrapper to catch multer specific errors
const handleChatMulterError = (req, res, next) => {
  uploadChatNote(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('File size exceeds the 2MB limit.', 413, 'FILE_TOO_LARGE'));
      }
      return next(new AppError(err.message, 400, 'UPLOAD_ERROR'));
    }
    next(err);
  });
};

router.post('/message', handleMessage);
router.post('/upload-note', handleChatMulterError, uploadNote);
router.get('/notes', getNotes);
router.delete('/notes/:id', deleteNote);

export default router;
