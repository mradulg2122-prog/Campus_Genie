// ============================================================
// controllers/ai.controller.js — AI chat with OpenRouter/Groq
// ============================================================
import { chatCompletion } from '../config/ai.js';
import { AppError } from '../middleware/errorHandler.js';
import logger from '../config/logger.js';

// ── System prompt for CampusGenie ───────────────────────────
const SYSTEM_PROMPT = `You are CampusGenie, an intelligent AI academic assistant designed exclusively for students.

Your capabilities:
- Help students understand difficult concepts
- Summarize notes and study materials
- Create study plans and schedules
- Explain homework and assignments
- Answer academic questions across all subjects
- Provide exam preparation strategies
- Help with essay writing and research

Your personality:
- Friendly, encouraging, and patient
- Clear and concise explanations
- Use examples and analogies
- Break down complex topics step by step
- Always motivate students to learn

Important rules:
- Only help with academic/educational topics
- Do not do entire assignments for students — guide them instead
- Always encourage critical thinking
- If unsure, say so honestly`;

// ── POST /api/v1/ai/chat ─────────────────────────────────────
export const chat = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;

    if (!message?.trim()) {
      return next(new AppError('Message is required', 400, 'NO_MESSAGE'));
    }

    if (message.length > 4000) {
      return next(new AppError('Message too long (max 4000 chars)', 400, 'MESSAGE_TOO_LONG'));
    }

    // Build conversation history
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      // Include last 10 turns of history to avoid token overflow
      ...history.slice(-10).map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: 'user', content: message.trim() },
    ];

    logger.info(`AI chat request from user ${req.user._id}: "${message.slice(0, 50)}..."`);

    const reply = await chatCompletion({
      messages,
      temperature: 0.7,
      maxTokens: 2048,
    });

    res.status(200).json({
      success: true,
      data: {
        reply,
        role: 'assistant',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/v1/ai/summarize ────────────────────────────────
export const summarize = async (req, res, next) => {
  try {
    const { text, style = 'bullet' } = req.body;

    if (!text?.trim()) {
      return next(new AppError('Text to summarize is required', 400, 'NO_TEXT'));
    }

    if (text.length > 10000) {
      return next(new AppError('Text too long (max 10000 chars)', 400, 'TEXT_TOO_LONG'));
    }

    const stylePrompts = {
      bullet: 'Create a concise bullet-point summary with the key points.',
      paragraph: 'Write a coherent paragraph summary highlighting the main ideas.',
      cornell: 'Create a Cornell-style summary with: Key Questions | Notes | Summary sections.',
      mindmap: 'Create a hierarchical mind map structure using markdown headers and bullets.',
      flashcard: 'Create 5-10 Q&A flashcard pairs for studying this material.',
    };

    const messages = [
      { role: 'system', content: 'You are an expert academic summarizer. Be precise and educational.' },
      {
        role: 'user',
        content: `${stylePrompts[style] || stylePrompts.bullet}\n\nContent to summarize:\n\n${text}`,
      },
    ];

    const summary = await chatCompletion({ messages, temperature: 0.5, maxTokens: 1500 });

    res.status(200).json({
      success: true,
      data: { summary, style, originalLength: text.length },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/v1/ai/explain ──────────────────────────────────
export const explain = async (req, res, next) => {
  try {
    const { concept, level = 'intermediate' } = req.body;

    if (!concept?.trim()) {
      return next(new AppError('Concept to explain is required', 400, 'NO_CONCEPT'));
    }

    const levels = {
      beginner: 'Explain as if to a 10-year-old with simple analogies.',
      intermediate: 'Explain for a college student with some background knowledge.',
      advanced: 'Explain at a graduate/expert level with technical depth.',
    };

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `${levels[level] || levels.intermediate}\n\nConcept to explain: ${concept}`,
      },
    ];

    const explanation = await chatCompletion({ messages, temperature: 0.6, maxTokens: 1500 });

    res.status(200).json({
      success: true,
      data: { explanation, concept, level },
    });
  } catch (error) {
    next(error);
  }
};
