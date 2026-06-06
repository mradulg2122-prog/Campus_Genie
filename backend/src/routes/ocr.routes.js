// ============================================================
// routes/ocr.routes.js — OCR analysis routes
// ============================================================
import { Router } from 'express';
import { extractText, analyzeImage, scanImage } from '../controllers/ocr.controller.js';
import { protect } from '../middleware/auth.js';
import { uploadSingle, handleMulterError } from '../middleware/upload.js';
import { uploadOCR, handleOCRMulterError } from '../middleware/upload.middleware.js';

const router = Router();

// Secure all OCR operations
router.use(protect);

// Endpoint for the new Gemini Vision Assignment Scanner
router.post('/scan', handleOCRMulterError(uploadOCR), scanImage);

// Legacy OCR routes
router.post('/extract', handleMulterError(uploadSingle), extractText);
router.post('/analyze', handleMulterError(uploadSingle), analyzeImage);

export default router;
