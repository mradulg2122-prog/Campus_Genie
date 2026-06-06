// ============================================================
// config/ai.js — AI provider configuration (OpenRouter + Groq)
// ============================================================
import OpenAI from 'openai';
import logger from './logger.js';

// ── OpenRouter client ────────────────────────────────────────
export const openRouterClient = new OpenAI({
  baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'https://campusgenie.ai',
    'X-Title': 'CampusGenie',
  },
});

// ── Groq client (fallback) ───────────────────────────────────
export const groqClient = new OpenAI({
  baseURL: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
  apiKey: process.env.GROQ_API_KEY,
});

// ── Model config ─────────────────────────────────────────────
export const AI_MODELS = {
  openrouter: {
    chat: process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-exp:free',
    planner: 'anthropic/claude-3-haiku',
  },
  groq: {
    chat: process.env.GROQ_MODEL || 'llama3-8b-8192',
    fast: 'gemma2-9b-it',
  },
};

// ── Chat completion with automatic fallback ──────────────────
export async function chatCompletion({ messages, model, temperature = 0.7, maxTokens = 1024 }) {
  const primaryModel = model || AI_MODELS.openrouter.chat;

  try {
    logger.debug(`AI request → OpenRouter (${primaryModel})`);
    const response = await openRouterClient.chat.completions.create({
      model: primaryModel,
      messages,
      temperature,
      max_tokens: maxTokens,
    });
    return response.choices[0].message.content;
  } catch (primaryError) {
    logger.warn(`OpenRouter failed, falling back to Groq: ${primaryError.message}`);

    try {
      const fallbackModel = AI_MODELS.groq.chat;
      const response = await groqClient.chat.completions.create({
        model: fallbackModel,
        messages,
        temperature,
        max_tokens: maxTokens,
      });
      return response.choices[0].message.content;
    } catch (fallbackError) {
      logger.error('Both AI providers failed:', fallbackError.message);
      throw new Error('AI service temporarily unavailable. Please try again.');
    }
  }
}
