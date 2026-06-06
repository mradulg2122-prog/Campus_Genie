// ============================================================
// utils/safeParseGeminiJSON.js — Safe JSON parsing for AI output
// ============================================================
import logger from '../config/logger.js';

/**
 * Clean and parse JSON responses from Google Gemini.
 * Bypasses conversational text, markdown wrapping, and malformed trailing commas.
 * @param {string} text Raw AI response text
 * @returns {object} Parsed JSON object
 */
export default function safeParseGeminiJSON(text) {
  if (!text) {
    throw new Error('Empty AI response received.');
  }

  let cleaned = text.trim();

  // 1. Remove markdown code block wraps (```json ... ``` or ``` ... ```)
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/, '');
  cleaned = cleaned.trim();

  // 2. Extract content between the first '{' and last '}'
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    logger.warn('Failed to locate matching brackets in response:', text);
    throw new Error('AI response did not contain a valid JSON object structure.');
  }

  cleaned = cleaned.slice(firstBrace, lastBrace + 1);

  // 3. Remove trailing commas before closing braces/brackets (invalid in standard JSON)
  cleaned = cleaned.replace(/,\s*([\]}])/g, '$1');

  // 4. Clean line breaks or control chars within strings that might cause parsing issues
  try {
    return JSON.parse(cleaned);
  } catch (error) {
    logger.error('safeParseGeminiJSON parsing crash. Raw text:', text);
    throw new Error(`JSON format error: ${error.message}`);
  }
}
