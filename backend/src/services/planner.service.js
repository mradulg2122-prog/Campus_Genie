// ============================================================
// services/planner.service.js — AI Schedule Generator
// ============================================================
import Assignment from '../models/assignment.model.js';
import { chatCompletion } from '../config/ai.js';
import safeParseGeminiJSON from '../utils/safeParseGeminiJSON.js';
import logger from '../config/logger.js';

/**
 * Generate a study plan for a student based on their active assignments.
 * @param {string} userId Owner of the assignments
 * @param {number} hoursPerDay Daily study hour limit
 * @returns {Promise<Array>} List of scheduled study sessions
 */
export async function generateAIStudySchedule(userId, hoursPerDay = 2) {
  // 1. Fetch incomplete assignments
  const assignments = await Assignment.find({
    user: userId,
    status: { $ne: 'completed' }
  }).lean();

  if (assignments.length === 0) {
    throw new Error('No active assignments found to plan. Please add assignments first.');
  }

  // 2. Prepare assignment list for AI
  const currentDate = new Date().toISOString().split('T')[0];
  const assignmentsList = assignments.map((a) => ({
    title: a.title,
    subject: a.subject,
    priority: a.priority,
    estimatedHours: a.estimatedHours || 2, // default if 0
    dueDate: a.dueDate ? new Date(a.dueDate).toISOString().split('T')[0] : null
  }));

  logger.info(`AI Planner: Scheduling ${assignments.length} assignments for user ${userId}`);

  // 3. Construct prompt
  const systemPrompt = 'You are a professional academic coordinator. You specialize in creating practical, achievable study calendars.';

  const userPrompt = `Generate a structured study session calendar based on the student's active assignments.

Current Date: ${currentDate}
Available hours per day: ${hoursPerDay} hours max.

Active Assignments:
${JSON.stringify(assignmentsList, null, 2)}

Guidelines:
1. Distribute the estimated hours for each assignment into focused study blocks (typically 1 to 2.5 hours long).
2. Schedule sessions on days between today (${currentDate}) and the assignment's due date. Avoid scheduling after the due date.
3. Prioritize urgent assignments (close due dates and high/urgent priority) first.
4. Distribute blocks evenly across available days to prevent daily fatigue. Total scheduled hours on any single day MUST NOT exceed ${hoursPerDay} hours.
5. Create logical session titles indicating what task block to perform.

Return a STRICT JSON array of study sessions matching this exact schema:
[
  {
    "title": "Study session title (e.g. \"Math HW 4: Formulate Eq 1-5\")",
    "assignmentTitle": "EXACT assignment title this block is for (must match one of the active assignment titles)",
    "date": "YYYY-MM-DD",
    "startTime": "HH:MM (24-hour format, e.g. \"09:00\" or \"15:30\")",
    "endTime": "HH:MM (24-hour format, e.g. \"11:00\" or \"17:00\")",
    "durationHours": 2.0,
    "priority": "low|medium|high|urgent"
  }
]

IMPORTANT: Do not write explanations, comments, or markdown wraps. Return ONLY raw valid JSON code.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ];

  // 4. Request completion
  const rawResponse = await chatCompletion({
    messages,
    temperature: 0.3,
    maxTokens: 2500
  });

  // 5. Parse response defensively
  try {
    const parsedBlocks = safeParseGeminiJSON(rawResponse);
    if (!Array.isArray(parsedBlocks)) {
      throw new Error('AI did not return a valid list array.');
    }
    return parsedBlocks;
  } catch (err) {
    logger.error('Failed to parse AI Planner completion: %s', err.message);
    throw new Error('AI Planner returned a malformed plan layout. Please try again.');
  }
}
