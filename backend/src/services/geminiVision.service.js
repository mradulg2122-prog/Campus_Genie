// ============================================================
// services/geminiVision.service.js — Gemini 2.0 Vision Interface
// ============================================================
import { GoogleGenerativeAI } from '@google/generative-ai';
import logger from '../config/logger.js';

/**
 * Convert file buffer to Gemini inline parts structure
 * @param {Buffer} buffer File buffer
 * @param {string} mimeType File mime type
 * @returns {object} Inline data structure
 */
function bufferToGenerativePart(buffer, mimeType) {
  return {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType,
    },
  };
}

/**
 * Scan an assignment image using Gemini 2.0 Flash Vision
 * @param {Buffer} buffer Image file buffer
 * @param {string} mimeType Image file mime type
 * @returns {Promise<string>} Gemini output text
 */
export async function scanAssignmentImage(buffer, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY environment variable is not configured.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Using gemini-2.0-flash which supports vision and structured JSON config
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash-lite',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const imagePart = bufferToGenerativePart(buffer, mimeType);
  const currentLocalDate = new Date().toISOString().split('T')[0];

  const prompt = `You are an expert OCR and academic assistant.
Analyze this image (which could be a handwritten homework sheet, screenshot, planner page, or study notice) and extract the assignment details.

Extract the details into a STRICT JSON object matching this schema:
{
  "title": "extracted assignment title (descriptive, clear)",
  "subject": "associated academic subject (e.g. Mathematics, History, Computer Science, Chemistry)",
  "description": "extracted guidelines, instructions, question list, or guidelines",
  "dueDate": "ISO YYYY-MM-DD date string representing the due date. If not found, set to \"\". If a relative date or weekday is mentioned, calculate it relative to the current local date: ${currentLocalDate}",
  "priority": "low, medium, high, or urgent (infer based on urgency of date or keywords)",
  "estimatedHours": 0,
  "tasks": ["list", "of", "sub-tasks", "or", "checklist", "items", "needed", "to", "complete", "this", "assignment"]
}

Rules:
1. "estimatedHours" must be a number (default to 0 if not estimable).
2. "dueDate" must be YYYY-MM-DD. If no due date can be found, return empty string "".
3. Return ONLY a single raw JSON block. Do not include markdown code block wrappers like \`\`\`json.`;

  logger.info(`Sending image to Gemini Vision OCR (mimetype: ${mimeType})...`);
  const result = await model.generateContent([prompt, imagePart]);
  const response = await result.response;
  const rawText = response.text();

  logger.debug('Gemini Vision OCR Response: %s', rawText);
  return rawText;
}
