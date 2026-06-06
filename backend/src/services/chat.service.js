// ============================================================
// services/chat.service.js — Chat completion with context
// ============================================================
import Note from '../models/note.model.js';
import { chatCompletion } from '../config/ai.js';
import logger from '../config/logger.js';

/**
 * Handle user messages, adding study note context if requested.
 * @param {string} userId Owner of the chat session
 * @param {string} message Current user text input
 * @param {Array} history Chat history array
 * @param {string} selectedNoteId Optional study note ID to query against
 * @returns {Promise<string>} AI text reply
 */
export async function processChatMessage(userId, message, history = [], selectedNoteId = null) {
  let noteContext = '';

  // 1. If a note is selected, load it to supply study context
  if (selectedNoteId) {
    const note = await Note.findOne({ _id: selectedNoteId, user: userId }).lean();
    if (note) {
      noteContext = `[Attached Study Note Reference]
Title: ${note.title}
Content:
${note.content}
------------------
Instructions: Prioritize answering from the note above. When using information directly from the note context, mention explicitly to the student that the information comes from their note. If the answer cannot be found in the note, rely on your general knowledge but indicate that the note does not specify this details.`;
    }
  }

  // 2. Setup system rules and personality
  const systemPrompt = `You are CampusGenie, a supportive AI academic assistant designed for flagship mobile study workflows.
Your goals are to explain concepts, summarize notes, answer note-based questions, help revise topics, generate study questions, and give productivity/study help.
Tone: concise, student-friendly, easy to understand, and visually clean on mobile viewports. Use simple markdown elements (bolding, lists, and small tables) for formatting.`;

  const messages = [
    { role: 'system', content: systemPrompt }
  ];

  if (noteContext) {
    messages.push({ role: 'system', content: noteContext });
  }

  // 3. Append history blocks (capping at last 8 messages for token size control)
  const historySlice = history.slice(-8).map((msg) => ({
    role: msg.role === 'assistant' ? 'assistant' : 'user',
    content: msg.content
  }));

  messages.push(...historySlice);

  // 4. Append user message
  messages.push({ role: 'user', content: message.trim() });

  logger.info(`AI Chat: Processing user ${userId} message (context note: ${selectedNoteId || 'none'})`);

  const reply = await chatCompletion({
    messages,
    temperature: 0.6,
    maxTokens: 2000
  });

  return reply;
}
