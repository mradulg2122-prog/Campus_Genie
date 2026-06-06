// ============================================================
// controllers/ocr.controller.js — Google Gemini Vision OCR
// ============================================================
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AppError } from '../middleware/errorHandler.js';
import logger from '../config/logger.js';
import asyncHandler from '../utils/asyncHandler.js';
import { scanAssignmentImage } from '../services/geminiVision.service.js';
import safeParseGeminiJSON from '../utils/safeParseGeminiJSON.js';
import { sendSuccess } from '../utils/apiResponse.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ── Helper: buffer to generative part ───────────────────────
function bufferToGenerativePart(buffer, mimeType) {
  return {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType,
    },
  };
}

// Promise timeout wrapper
const withTimeout = (promise, ms) => {
  let id;
  const timeoutPromise = new Promise((_, reject) => {
    id = setTimeout(() => {
      reject(new Error('TIMEOUT'));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(id);
  });
};

// Fallback parsing logic if JSON parsing fails
const fallbackParseGeminiJSON = (text) => {
  const data = {
    title: 'Untitled Scanned Assignment',
    subject: 'General',
    description: '',
    dueDate: '',
    priority: 'medium',
    estimatedHours: 0,
    tasks: []
  };

  if (!text) return data;

  try {
    const titleMatch = text.match(/"title"\s*:\s*"([^"]+)"/i) || text.match(/title\s*:\s*([^\n]+)/i);
    if (titleMatch) {
      data.title = titleMatch[1].trim().replace(/^["']|["']$/g, '');
    }

    const subjectMatch = text.match(/"subject"\s*:\s*"([^"]+)"/i) || text.match(/subject\s*:\s*([^\n]+)/i);
    if (subjectMatch) {
      data.subject = subjectMatch[1].trim().replace(/^["']|["']$/g, '');
    }

    const descMatch = text.match(/"description"\s*:\s*"([^"]+)"/i) || text.match(/description\s*:\s*([^\n]+)/i);
    if (descMatch) {
      data.description = descMatch[1].trim().replace(/^["']|["']$/g, '');
    } else {
      data.description = text.slice(0, 200).trim();
    }

    const dateMatch = text.match(/"dueDate"\s*:\s*"([^"]+)"/i) || text.match(/dueDate\s*:\s*([^\n]+)/i);
    if (dateMatch) {
      const rawDate = dateMatch[1].trim().replace(/^["']|["']$/g, '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        data.dueDate = rawDate;
      }
    }

    const priorityMatch = text.match(/"priority"\s*:\s*"([^"]+)"/i) || text.match(/priority\s*:\s*([^\n]+)/i);
    if (priorityMatch) {
      const rawPriority = priorityMatch[1].trim().replace(/^["']|["']$/g, '').toLowerCase();
      if (['low', 'medium', 'high', 'urgent'].includes(rawPriority)) {
        data.priority = rawPriority;
      }
    }

    const hoursMatch = text.match(/"estimatedHours"\s*:\s*(\d+(?:\.\d+)?)/i) || text.match(/estimatedHours\s*:\s*(\d+(?:\.\d+)?)/i);
    if (hoursMatch) {
      data.estimatedHours = parseFloat(hoursMatch[1]);
    }

    const tasksMatch = text.match(/"tasks"\s*:\s*\[([^\]]+)\]/i);
    if (tasksMatch) {
      data.tasks = tasksMatch[1]
        .split(',')
        .map(t => t.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    }
  } catch (e) {
    logger.warn('Fallback parser encountered an error: %s', e.message);
  }

  return data;
};

// Normalization function to ensure clean and safe values
const normalizeParsedData = (parsedData) => {
  if (!parsedData || typeof parsedData !== 'object') {
    parsedData = {};
  }
  return {
    title: (parsedData.title || 'Untitled Scanned Assignment').toString().trim().slice(0, 100),
    subject: (parsedData.subject || 'General').toString().trim().slice(0, 60),
    description: (parsedData.description || '').toString().trim().slice(0, 2000),
    dueDate: (parsedData.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(parsedData.dueDate.toString().trim())) 
      ? parsedData.dueDate.toString().trim() 
      : '',
    priority: ['low', 'medium', 'high', 'urgent'].includes(parsedData.priority?.toString().toLowerCase().trim())
      ? parsedData.priority.toString().toLowerCase().trim()
      : 'medium',
    estimatedHours: (typeof parsedData.estimatedHours === 'number' && !isNaN(parsedData.estimatedHours))
      ? Math.max(0, Math.min(24, parsedData.estimatedHours))
      : (isNaN(parseFloat(parsedData.estimatedHours)) ? 0 : Math.max(0, Math.min(24, parseFloat(parsedData.estimatedHours)))),
    tasks: Array.isArray(parsedData.tasks)
      ? parsedData.tasks
          .map(t => (t || '').toString().trim())
          .filter(t => t.length > 0)
          .slice(0, 20)
      : [],
  };
};

// ── POST /api/v1/ocr/scan (New Hardened Scanner Endpoint) ─────
export const scanImage = asyncHandler(async (req, res, next) => {
  if (!req.file || req.file.size === 0) {
    return next(new AppError('No image uploaded.', 400, 'NO_FILE'));
  }

  let rawResult;
  try {
    rawResult = await withTimeout(
      scanAssignmentImage(req.file.buffer, req.file.mimetype),
      25000
    );
  } catch (error) {
    logger.error('OCR Scanning failed or timed out: %s', error.message);
    return next(new AppError('Gemini could not read this image.', 422, 'GEMINI_READ_FAILED'));
  }

  let parsedData;
  try {
    parsedData = safeParseGeminiJSON(rawResult);
  } catch (parseError) {
    logger.warn('Failed to parse Gemini output, using fallback parser: %s', parseError.message);
    parsedData = fallbackParseGeminiJSON(rawResult);
  }

  const normalizedData = normalizeParsedData(parsedData);
  logger.info(`OCR Scanner successfully processed assignment: "${normalizedData.title}"`);
  return sendSuccess(res, 200, normalizedData, 'Image scanned and parsed successfully');
});

// ── POST /api/v1/ocr/extract ─────────────────────────────────
export const extractText = asyncHandler(async (req, res, next) => {
  if (!req.file || req.file.size === 0) {
    return next(new AppError('No image uploaded.', 400, 'NO_FILE'));
  }

  if (!process.env.GEMINI_API_KEY) {
    return next(new AppError('Gemini API not configured', 503, 'AI_NOT_CONFIGURED'));
  }

  logger.info(`OCR request: ${req.file.originalname} (${req.file.size} bytes)`);

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
  const imagePart = bufferToGenerativePart(req.file.buffer, req.file.mimetype);

  const prompt = `You are an expert OCR and document analysis AI.

Please extract ALL text from this image with high accuracy. Follow these rules:
1. Preserve the original structure and formatting as much as possible
2. Use markdown formatting where appropriate (headers, lists, tables)
3. For handwritten text, do your best to interpret it
4. If the image contains mathematical equations, render them in LaTeX format
5. If the image contains tables, format them as markdown tables
6. Return ONLY the extracted text content, no commentary

Extract all text from the image now:`;

  try {
    const result = await withTimeout(model.generateContent([prompt, imagePart]), 25000);
    const response = await result.response;
    const extractedText = response.text();

    logger.info(`OCR successful: ${extractedText.length} characters extracted`);

    return sendSuccess(res, 200, {
      extractedText,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      charCount: extractedText.length,
    });
  } catch (error) {
    logger.error('OCR Extraction failed or timed out: %s', error.message);
    return next(new AppError('Gemini could not read this image.', 422, 'GEMINI_READ_FAILED'));
  }
});

// ── POST /api/v1/ocr/analyze ─────────────────────────────────
export const analyzeImage = asyncHandler(async (req, res, next) => {
  if (!req.file || req.file.size === 0) {
    return next(new AppError('No image uploaded.', 400, 'NO_FILE'));
  }

  const { analysisType = 'general' } = req.body;
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
  const imagePart = bufferToGenerativePart(req.file.buffer, req.file.mimetype);

  const prompts = {
    general: 'Analyze this image and provide: 1) Extracted text, 2) Main topics, 3) Key concepts, 4) A brief summary',
    study: 'This is a study material. Extract text, identify key concepts, create a brief summary, and suggest 3 study questions.',
    math: 'Extract all mathematical content, equations, and steps. Format equations in LaTeX. Explain each step.',
    diagram: 'Describe this diagram in detail. Extract any text labels. Explain what concept it illustrates.',
  };

  try {
    const result = await withTimeout(
      model.generateContent([prompts[analysisType] || prompts.general, imagePart]),
      25000
    );
    const response = await result.response;
    const analysis = response.text();

    return sendSuccess(res, 200, {
      analysis,
      analysisType,
      fileName: req.file.originalname,
    });
  } catch (error) {
    logger.error('OCR Analysis failed or timed out: %s', error.message);
    return next(new AppError('Gemini could not read this image.', 422, 'GEMINI_READ_FAILED'));
  }
});
