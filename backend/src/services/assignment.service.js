import mongoose from 'mongoose';
import Assignment from '../models/assignment.model.js';

/**
 * Get assignments with search, filters, and pagination
 */
export const getAssignments = async (userId, filters = {}) => {
  const { status, priority, subject, tags, page = 1, limit = 50, search, overdue } = filters;
  
  const query = { user: userId };
  
  if (status) {
    query.status = status;
  }
  
  if (priority) {
    query.priority = priority;
  }
  
  if (subject) {
    query.subject = subject;
  }
  
  if (tags) {
    const tagsArray = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean);
    if (tagsArray.length > 0) {
      query.tags = { $in: tagsArray };
    }
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  
  const now = new Date();
  if (overdue === 'true') {
    query.dueDate = { $lt: now };
    query.status = { $ne: 'completed' };
  } else if (overdue === 'false') {
    query.$or = [
      { dueDate: { $gte: now } },
      { status: 'completed' }
    ];
  }
  
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  
  const [assignments, total] = await Promise.all([
    Assignment.find(query)
      .sort({ dueDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10)),
    Assignment.countDocuments(query)
  ]);
  
  return {
    assignments,
    total,
    page: parseInt(page, 10),
    limit: parseInt(limit, 10)
  };
};

/**
 * Find single assignment by ID and verify ownership
 */
export const getAssignmentById = async (id, userId) => {
  return await Assignment.findOne({ _id: id, user: userId });
};

/**
 * Create a new assignment
 */
export const createAssignment = async (userId, data) => {
  return await Assignment.create({ ...data, user: userId });
};

/**
 * Update an assignment (retrieves and saves to run pre-save validators and hooks)
 */
export const updateAssignment = async (id, userId, data) => {
  const assignment = await Assignment.findOne({ _id: id, user: userId });
  if (!assignment) return null;
  
  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined) {
      assignment[key] = data[key];
    }
  });
  
  return await assignment.save();
};

/**
 * Delete an assignment
 */
export const deleteAssignment = async (id, userId) => {
  return await Assignment.findOneAndDelete({ _id: id, user: userId });
};

/**
 * Get assignments statistics for dashboard metrics
 */
export const getStats = async (userId) => {
  const now = new Date();
  
  const stats = await Assignment.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        todo: {
          $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] }
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
        },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ['$status', 'completed'] },
                  { $lt: ['$dueDate', now] }
                ]
              },
              1,
              0
            ]
          }
        },
        totalEstimatedHours: { $sum: '$estimatedHours' },
        completedEstimatedHours: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$estimatedHours', 0] }
        }
      }
    }
  ]);
  
  const priorityDist = await Assignment.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$priority',
        count: { $sum: 1 }
      }
    }
  ]);
  
  const subjectDist = await Assignment.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$subject',
        count: { $sum: 1 }
      }
    }
  ]);

  const defaultStats = stats[0] || {
    total: 0,
    todo: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    totalEstimatedHours: 0,
    completedEstimatedHours: 0
  };

  return {
    summary: {
      total: defaultStats.total,
      todo: defaultStats.todo,
      inProgress: defaultStats.inProgress,
      completed: defaultStats.completed,
      overdue: defaultStats.overdue,
      totalEstimatedHours: defaultStats.totalEstimatedHours,
      completedEstimatedHours: defaultStats.completedEstimatedHours,
      completionRate: defaultStats.total > 0 ? Math.round((defaultStats.completed / defaultStats.total) * 100) : 0
    },
    priorities: priorityDist.reduce((acc, p) => {
      if (p._id) acc[p._id] = p.count;
      return acc;
    }, { low: 0, medium: 0, high: 0, urgent: 0 }),
    subjects: subjectDist.reduce((acc, s) => {
      if (s._id) acc[s._id] = s.count;
      return acc;
    }, {})
  };
};
