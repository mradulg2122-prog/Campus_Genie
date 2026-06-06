// ============================================================
// pages/assignments/AssignmentsPage.jsx
// ============================================================
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  Plus,
  Search,
  Clock,
  Trash2,
  Edit2,
  CheckCircle,
  AlertTriangle,
  Folder,
  X,
  Sparkles,
  Inbox
} from 'lucide-react';
import toast from 'react-hot-toast';
import { assignmentService } from '@services/assignment.service.js';
import useUIStore from '@store/uiStore.js';
import Button from '@components/ui/Button.jsx';
import Input from '@components/ui/Input.jsx';
import Card, { StatCard } from '@components/ui/Card.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { AssignmentBoardSkeleton } from '@components/ui/Skeleton.jsx';
import EmptyState from '@components/ui/EmptyState.jsx';

// ── Priority styling configuration ───────────────────────────
const PRIORITY_THEMES = {
  urgent: {
    badge: 'text-red-400 bg-red-500/10 border-red-500/20',
    border: 'border-red-500/35',
    text: 'text-red-400',
    bg: 'bg-red-500/5'
  },
  high: {
    badge: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    border: 'border-orange-500/20',
    text: 'text-orange-400',
    bg: 'bg-orange-500/5'
  },
  medium: {
    badge: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    border: 'border-amber-500/20',
    text: 'text-amber-400',
    bg: 'bg-amber-500/5'
  },
  low: {
    badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    border: 'border-emerald-500/20',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/5'
  }
};

// ── Droppable Kanban Column Component ──────────────────────────
function KanbanColumn({ id, title, count, children, colorClass }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-w-[310px] flex flex-col gap-4 p-4 rounded-2xl border transition-all duration-200 ${
        isOver
          ? 'border-brand-500 bg-brand-500/5 shadow-brand-sm'
          : 'border-surface-dark-border bg-surface-dark-card/25'
      }`}
    >
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${colorClass}`} />
          <h3 className="font-display font-bold text-white text-base tracking-wide">
            {title}
          </h3>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/5 text-white/50 border border-white/5">
          {count}
        </span>
      </div>

      <div className="flex-1 flex flex-col gap-3 min-h-[300px] overflow-y-auto max-h-[600px] pr-1 scrollbar-hide">
        {children}
      </div>
    </div>
  );
}

// ── Draggable Assignment Card Component ────────────────────────
function AssignmentCard({ assignment, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: assignment._id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : undefined;

  const pTheme = PRIORITY_THEMES[assignment.priority] || PRIORITY_THEMES.medium;
  const daysLeft = assignment.daysRemaining;
  const isOverdue = assignment.isOverdue;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`glass-card p-4 hover:border-brand-500/30 hover:shadow-brand-sm cursor-grab active:cursor-grabbing transition-all select-none relative group ${
        isDragging ? 'opacity-40 border-brand-500/50 shadow-none' : ''
      } ${isOverdue ? 'border-red-500/30 bg-red-500/5' : ''}`}
    >
      <div className="flex flex-col gap-2.5">
        {/* Subject & Actions */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-2xs font-bold px-2 py-0.5 rounded bg-white/5 text-brand-300 border border-white/5 uppercase tracking-wider">
            {assignment.subject}
          </span>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(assignment);
              }}
              className="p-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            >
              <Edit2 size={12} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(assignment._id);
              }}
              className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <h4 className="font-semibold text-sm text-white line-clamp-1 leading-snug">
            {assignment.title}
          </h4>
          {assignment.description && (
            <p className="text-white/40 text-xs mt-1 line-clamp-2 leading-relaxed">
              {assignment.description}
            </p>
          )}
        </div>

        {/* Tags */}
        {assignment.tags && assignment.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-0.5">
            {assignment.tags.map((tag) => (
              <span key={tag} className="text-3xs bg-white/5 text-white/50 px-1.5 py-0.5 rounded-md">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="border-t border-surface-dark-border/40 my-0.5" />

        {/* Footer info */}
        <div className="flex items-center justify-between gap-2">
          <span className={`text-2xs px-2 py-0.5 rounded-full border ${pTheme.badge}`}>
            {assignment.priority}
          </span>

          <div className="flex items-center gap-1.5 text-2xs text-white/40">
            <Clock size={11} />
            {assignment.status === 'completed' ? (
              <span className="text-emerald-400 font-medium">Completed</span>
            ) : isOverdue ? (
              <span className="text-red-400 font-semibold flex items-center gap-0.5 animate-pulse">
                <AlertTriangle size={10} /> Overdue
              </span>
            ) : daysLeft === 0 ? (
              <span className="text-amber-400 font-semibold">Due today</span>
            ) : daysLeft === 1 ? (
              <span className="text-amber-300 font-medium">Due tomorrow</span>
            ) : (
              <span>{daysLeft} days left</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page Component ──────────────────────────────────────
export default function AssignmentsPage() {
  const { setPageTitle } = useUIStore();
  const queryClient = useQueryClient();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const [subjectFilter, setSubjectFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [overdueFilter, setOverdueFilter] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    status: 'todo',
    estimatedHours: 0,
    tagsString: ''
  });

  useEffect(() => {
    setPageTitle('Kanban Workspace');
  }, [setPageTitle]);

  // Set up dnd-kit sensors with distance threshold for smooth clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // ── Queries & Mutations ──────────────────────────────────────
  const { data: assignmentsRes, isLoading: loadingAssignments } = useQuery({
    queryKey: ['assignments', debouncedSearchTerm, subjectFilter, priorityFilter, overdueFilter],
    queryFn: () =>
      assignmentService.getAll({
        search: debouncedSearchTerm || undefined,
        subject: subjectFilter || undefined,
        priority: priorityFilter || undefined,
        overdue: overdueFilter ? 'true' : undefined
      })
  });

  const { data: statsRes, isLoading: loadingStats } = useQuery({
    queryKey: ['assignment-stats'],
    queryFn: assignmentService.getStats
  });

  const createMutation = useMutation({
    mutationFn: assignmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['assignment-stats'] });
      toast.success('Assignment created!');
      handleCloseModal();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to create assignment');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => assignmentService.update(id, data),
    // ── Resilient Optimistic Updates with Rollback ─────────────────────
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ['assignments'] });
      await queryClient.cancelQueries({ queryKey: ['assignment-stats'] });

      // Snapshot the current cached queries
      const previousAssignments = queryClient.getQueriesData({ queryKey: ['assignments'] });
      const previousStats = queryClient.getQueryData(['assignment-stats']);

      // Optimistically apply the changes across all matching query keys
      queryClient.setQueriesData({ queryKey: ['assignments'] }, (old) => {
        if (!old || !old.data) return old;
        return {
          ...old,
          data: old.data.map((item) =>
            item._id === id ? { ...item, ...data } : item
          )
        };
      });

      // Return context for error rollback
      return { previousAssignments, previousStats };
    },
    onError: (err, variables, context) => {
      // Restore previous state if mutation fails
      if (context?.previousAssignments) {
        context.previousAssignments.forEach(([key, value]) => {
          queryClient.setQueryData(key, value);
        });
      }
      if (context?.previousStats) {
        queryClient.setQueryData(['assignment-stats'], context.previousStats);
      }
      toast.error(err.response?.data?.message || 'Failed to update assignment');
    },
    onSuccess: (data, variables) => {
      if (!variables.silent) {
        toast.success('Assignment updated!');
        handleCloseModal();
      }
    },
    onSettled: () => {
      // Always sync cache with server truth
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['assignment-stats'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: assignmentService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['assignment-stats'] });
      toast.success('Assignment deleted');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete assignment');
    }
  });

  // ── Drag & Drop Handlers ─────────────────────────────────────
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const assignmentId = active.id;
    const newStatus = over.id; // 'todo', 'in_progress', or 'completed'

    const list = assignmentsRes?.data || [];
    const current = list.find((a) => a._id === assignmentId);

    if (current && current.status !== newStatus) {
      // Optimistically update status (silencing the success toast)
      updateMutation.mutate({
        id: assignmentId,
        data: { status: newStatus },
        silent: true
      });
    }
  };

  // ── Modal Actions ────────────────────────────────────────────
  const handleOpenAdd = () => {
    setSelectedAssignment(null);
    setFormData({
      title: '',
      subject: '',
      description: '',
      dueDate: '',
      priority: 'medium',
      status: 'todo',
      estimatedHours: 0,
      tagsString: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (assignment) => {
    setSelectedAssignment(assignment);
    const dateFormatted = assignment.dueDate
      ? new Date(assignment.dueDate).toISOString().split('T')[0]
      : '';
    setFormData({
      title: assignment.title,
      subject: assignment.subject,
      description: assignment.description || '',
      dueDate: dateFormatted,
      priority: assignment.priority,
      status: assignment.status,
      estimatedHours: assignment.estimatedHours || 0,
      tagsString: assignment.tags ? assignment.tags.join(', ') : ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedAssignment(null);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (!formData.title.trim()) return toast.error('Title is required');
    if (!formData.subject.trim()) return toast.error('Subject is required');
    if (!formData.dueDate) return toast.error('Due date is required');

    const processedTags = formData.tagsString
      ? formData.tagsString
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const payload = {
      title: formData.title.trim(),
      subject: formData.subject.trim(),
      description: formData.description.trim(),
      dueDate: new Date(formData.dueDate).toISOString(),
      priority: formData.priority,
      status: formData.status,
      estimatedHours: Number(formData.estimatedHours),
      tags: processedTags
    };

    if (selectedAssignment) {
      updateMutation.mutate({ id: selectedAssignment._id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      deleteMutation.mutate(id);
    }
  };

  // Group assignments by status
  const assignments = assignmentsRes?.data || [];
  const hasActiveFilters = Boolean(searchTerm || subjectFilter || priorityFilter || overdueFilter);
  const todoItems = assignments.filter((a) => a.status === 'todo');
  const inProgressItems = assignments.filter((a) => a.status === 'in_progress');
  const completedItems = assignments.filter((a) => a.status === 'completed');

  // Subjects list for filter dropdown
  const uniqueSubjects = statsRes?.data?.subjects
    ? Object.keys(statsRes.data.subjects)
    : [];

  const statsSummary = statsRes?.data?.summary || {
    total: 0,
    todo: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    totalEstimatedHours: 0,
    completedEstimatedHours: 0,
    completionRate: 0
  };

  return (
    <div className="page-container flex flex-col gap-6">
      {/* ── Top Header Area ────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            Kanban Workspace <Sparkles className="text-brand-400 w-6 h-6 animate-pulse" />
          </h1>
          <p className="text-sm text-white/50 mt-1">
            Drag and drop assignments to track progress and study hours.
          </p>
        </div>
        <Button
          variant="brand"
          leftIcon={<Plus size={18} />}
          onClick={handleOpenAdd}
        >
          Add Assignment
        </Button>
      </div>

      {/* ── Stats Metric Cards ────────────────────────────────── */}
      {loadingStats ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Assignments"
            value={statsSummary.total}
            icon={<Folder size={20} />}
            color="brand"
            delay={0.05}
          />
          <StatCard
            label="In Progress"
            value={statsSummary.inProgress}
            icon={<Clock size={20} />}
            color="warning"
            delay={0.1}
          />
          <StatCard
            label="Completed Rate"
            value={`${statsSummary.completionRate}%`}
            icon={<CheckCircle size={20} />}
            color="success"
            trend={{
              positive: true,
              text: `${statsSummary.completed} / ${statsSummary.total} done`
            }}
            delay={0.15}
          />
          <StatCard
            label="Overdue Assignments"
            value={statsSummary.overdue}
            icon={<AlertTriangle size={20} />}
            color={statsSummary.overdue > 0 ? 'danger' : 'accent'}
            trend={{
              positive: statsSummary.overdue === 0,
              text: statsSummary.overdue > 0 ? 'Action required!' : 'All clean'
            }}
            delay={0.2}
          />
        </div>
      )}

      {/* ── Filter / Search Panel ──────────────────────────────── */}
      <Card elevated className="py-4 px-5">
        <div className="flex flex-col lg:flex-row items-center gap-4">
          {/* Search bar */}
          <div className="w-full lg:w-1/3 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Search assignments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10 py-2.5 text-sm"
            />
          </div>

          {/* Filters */}
          <div className="w-full lg:flex-1 flex flex-wrap items-center gap-3">
            {/* Subject Select */}
            <div className="flex-1 min-w-[150px] relative">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="input-field py-2.5 pr-8 text-sm appearance-none cursor-pointer"
              >
                <option value="">All Subjects</option>
                {uniqueSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-xs">
                ▼
              </div>
            </div>

            {/* Priority Select */}
            <div className="flex-1 min-w-[150px] relative">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="input-field py-2.5 pr-8 text-sm appearance-none cursor-pointer"
              >
                <option value="">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-xs">
                ▼
              </div>
            </div>

            {/* Overdue Checkbox */}
            <button
              onClick={() => setOverdueFilter(!overdueFilter)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                overdueFilter
                  ? 'bg-red-500/20 border-red-500/50 text-red-400 shadow-glow-sm'
                  : 'bg-white/5 border-surface-dark-border text-white/50 hover:bg-white/10'
              }`}
            >
              <AlertTriangle size={14} />
              Overdue Only
            </button>
          </div>
        </div>
      </Card>

      {/* ── Kanban Board Workspace ──────────────────────────────── */}
      {loadingAssignments ? (
        <AssignmentBoardSkeleton />
      ) : assignments.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={hasActiveFilters ? "No assignments found" : "Workspace is empty"}
          description={
            hasActiveFilters
              ? "No assignments match your search or filter criteria. Try clearing them to see all your tasks."
              : "Welcome to your Kanban Workspace! Create an assignment to start organizing your academic workflow."
          }
          actionLabel={hasActiveFilters ? "Clear All Filters" : "Add Your First Assignment"}
          onAction={() => {
            if (hasActiveFilters) {
              setSearchTerm('');
              setSubjectFilter('');
              setPriorityFilter('');
              setOverdueFilter(false);
            } else {
              handleOpenAdd();
            }
          }}
          className="mt-4"
        />
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="flex flex-col lg:flex-row gap-5 overflow-x-auto pb-4 scrollbar-hide">
            <KanbanColumn
              id="todo"
              title="To Do"
              count={todoItems.length}
              colorClass="bg-white/40"
            >
              {todoItems.map((item) => (
                <AssignmentCard
                  key={item._id}
                  assignment={item}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                />
              ))}
              {todoItems.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 border border-dashed border-white/5 rounded-xl text-center px-4 bg-white/[0.01]">
                  <p className="text-white/20 text-xs font-medium">No pending assignments</p>
                </div>
              )}
            </KanbanColumn>

            <KanbanColumn
              id="in_progress"
              title="In Progress"
              count={inProgressItems.length}
              colorClass="bg-amber-400"
            >
              {inProgressItems.map((item) => (
                <AssignmentCard
                  key={item._id}
                  assignment={item}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                />
              ))}
              {inProgressItems.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 border border-dashed border-white/5 rounded-xl text-center px-4 bg-white/[0.01]">
                  <p className="text-white/20 text-xs font-medium">Drag assignments here to start</p>
                </div>
              )}
            </KanbanColumn>

            <KanbanColumn
              id="completed"
              title="Completed"
              count={completedItems.length}
              colorClass="bg-emerald-400"
            >
              {completedItems.map((item) => (
                <AssignmentCard
                  key={item._id}
                  assignment={item}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                />
              ))}
              {completedItems.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 border border-dashed border-white/5 rounded-xl text-center px-4 bg-white/[0.01]">
                  <p className="text-white/20 text-xs font-medium">Complete assignments to fill this column</p>
                </div>
              )}
            </KanbanColumn>
          </div>
        </DndContext>
      )}

      {/* ── Add / Edit Assignment Modal ─────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/75 backdrop-blur-md"
              onClick={handleCloseModal}
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg glass-card p-6 border-white/10 shadow-glow-lg overflow-hidden flex flex-col gap-4 max-h-[90vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-2 border-b border-surface-dark-border">
                <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                  {selectedAssignment ? 'Edit Assignment' : 'Add Assignment'}
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="p-1 rounded bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4 overflow-y-auto pr-1">
                <Input
                  label="Assignment Title"
                  required
                  placeholder="e.g. CS302 Algorithm Homework 4"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Subject"
                    required
                    placeholder="e.g. Computer Science"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />

                  <Input
                    label="Due Date"
                    required
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Priority */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-white/70">Priority</label>
                    <div className="relative">
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                        className="input-field py-3 pr-8 text-sm appearance-none cursor-pointer"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-xs">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-white/70">Status</label>
                    <div className="relative">
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="input-field py-3 pr-8 text-sm appearance-none cursor-pointer"
                      >
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-xs">
                        ▼
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Estimated Hours"
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="e.g. 4.5"
                    value={formData.estimatedHours}
                    onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                  />

                  <Input
                    label="Tags (comma separated)"
                    placeholder="e.g. coding, math, essay"
                    value={formData.tagsString}
                    onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-white/70">Description</label>
                  <textarea
                    placeholder="Provide details about constraints, guidelines, etc."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field h-24 py-2 resize-none"
                    maxLength={2000}
                  />
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-dark-border mt-2">
                  <Button variant="muted" onClick={handleCloseModal}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="brand"
                    isLoading={createMutation.isPending || updateMutation.isPending}
                  >
                    {selectedAssignment ? 'Save Changes' : 'Create Assignment'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
