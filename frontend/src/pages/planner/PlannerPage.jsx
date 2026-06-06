// ============================================================
// pages/planner/PlannerPage.jsx — AI Planner Page Workspace
// ============================================================
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Sparkles, Calendar, Check, Trash2, Clock, BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';
import { plannerService } from '@services/planner.service.js';
import useUIStore from '@store/uiStore.js';
import Button from '@components/ui/Button.jsx';
import Card from '@components/ui/Card.jsx';
import EmptyState from '@components/ui/EmptyState.jsx';

const PRIORITY_THEMES = {
  urgent: {
    badge: 'text-red-400 bg-red-500/10 border-red-500/20',
    border: 'border-red-500/35',
    bg: 'bg-red-500/5'
  },
  high: {
    badge: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    border: 'border-orange-500/20',
    bg: 'bg-orange-500/5'
  },
  medium: {
    badge: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    border: 'border-amber-500/20',
    bg: 'bg-amber-500/5'
  },
  low: {
    badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    border: 'border-emerald-500/20',
    bg: 'bg-emerald-500/5'
  }
};

export default function PlannerPage() {
  const { setPageTitle } = useUIStore();
  const queryClient = useQueryClient();
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setPageTitle('Study Planner');
  }, [setPageTitle]);

  // ── Queries & Mutations ──────────────────────────────────────
  const { data: sessionsRes, isLoading } = useQuery({
    queryKey: ['study-sessions'],
    queryFn: () => plannerService.getAll()
  });

  const generatePlanMutation = useMutation({
    mutationFn: plannerService.generateAIPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-sessions'] });
      toast.success('AI study calendar generated successfully!');
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to generate plan';
      toast.error(msg);
    },
    onSettled: () => {
      setIsGenerating(false);
    }
  });

  const toggleCompleteMutation = useMutation({
    mutationFn: ({ id, completed }) => plannerService.update(id, { completed }),
    onMutate: async ({ id, completed }) => {
      // Optimistically update cache
      await queryClient.cancelQueries({ queryKey: ['study-sessions'] });
      const previousSessions = queryClient.getQueryData(['study-sessions']);

      queryClient.setQueryData(['study-sessions'], (old) => {
        if (!old || !old.data) return old;
        return {
          ...old,
          data: old.data.map(session =>
            session._id === id ? { ...session, completed } : session
          )
        };
      });

      return { previousSessions };
    },
    onError: (err, variables, context) => {
      if (context?.previousSessions) {
        queryClient.setQueryData(['study-sessions'], context.previousSessions);
      }
      toast.error('Failed to update session.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['study-sessions'] });
    }
  });

  const deleteSessionMutation = useMutation({
    mutationFn: plannerService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-sessions'] });
      toast.success('Session block deleted');
    },
    onError: () => {
      toast.error('Failed to delete session block.');
    }
  });

  const sessions = sessionsRes?.data || [];
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(s => s.completed);
  const completionPercentage = totalSessions > 0
    ? Math.round((completedSessions.length / totalSessions) * 100)
    : 0;

  // Grouping sessions chronologically by date
  const groupSessionsByDate = (sessionList) => {
    const groups = {};
    sessionList.forEach((s) => {
      if (!s.date) return;
      const dateStr = s.date.split('T')[0];
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(s);
    });
    return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
  };

  const formattedGroups = groupSessionsByDate(sessions);

  const formatDateHeader = (dateStr) => {
    const parts = dateStr.split('-');
    // Parse directly as local timezone parameters to avoid UTC timezone shifts
    const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
    return localDate.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleGeneratePlan = () => {
    setIsGenerating(true);
    generatePlanMutation.mutate({ hoursPerDay: 2 });
  };

  const handleDeleteSession = (id) => {
    if (window.confirm('Delete this study session? This cannot be undone.')) {
      deleteSessionMutation.mutate(id);
    }
  };

  return (
    <div className="page-container flex flex-col gap-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            Study Planner <Calendar className="text-brand-400 w-6 h-6" />
          </h1>
          <p className="text-sm text-white/50 mt-1">
            Let AI structure daily study sessions from your assignments.
          </p>
        </div>
        <Button
          variant="brand"
          leftIcon={<Sparkles size={16} />}
          isLoading={isGenerating}
          onClick={handleGeneratePlan}
        >
          Generate AI Plan
        </Button>
      </div>

      {/* ── Progress Card ── */}
      {totalSessions > 0 && (
        <Card elevated className="p-5 flex flex-col sm:flex-row items-center gap-5 justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 bg-gradient-brand h-full" />
          <div className="flex-1 flex flex-col gap-1.5 w-full">
            <div className="flex justify-between text-xs font-semibold tracking-wide uppercase text-white/40">
              <span>Overall Progress</span>
              <span className="text-brand-300 font-bold">{completionPercentage}% Completed</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPercentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full bg-gradient-brand rounded-full"
              />
            </div>
            <p className="text-white/40 text-xs italic mt-0.5">
              {completedSessions.length} of {totalSessions} study sessions complete
            </p>
          </div>
        </Card>
      )}

      {/* ── Sessions List / Calendar View ── */}
      {isLoading ? (
        <div className="flex flex-col gap-6 mt-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <div className="w-48 h-5 bg-white/5 rounded animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-28 bg-white/5 rounded-2xl animate-pulse" />
                <div className="h-28 bg-white/5 rounded-2xl animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : totalSessions === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No study plan generated"
          description="Your planner is empty. Click the button to automatically generate a study plan from your current active assignments."
          actionLabel="Generate AI Plan"
          onAction={handleGeneratePlan}
          className="mt-4"
        />
      ) : (
        <div className="flex flex-col gap-8 mt-2">
          {formattedGroups.map(([dateStr, daySessions]) => (
            <div key={dateStr} className="flex flex-col gap-4">
              <h3 className="font-display font-bold text-sm tracking-wider uppercase text-white/50 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-brand-500 rounded-full" />
                {formatDateHeader(dateStr)}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {daySessions.map((session) => {
                  const pTheme = PRIORITY_THEMES[session.priority] || PRIORITY_THEMES.medium;
                  const isDone = session.completed;

                  return (
                    <motion.div
                      key={session._id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`glass-card p-4 relative flex flex-col gap-3 group transition-all duration-200 border-white/5 hover:border-brand-500/20 ${
                        isDone ? 'opacity-50 border-emerald-500/25 bg-emerald-500/[0.01]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3 justify-between">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {/* Circle Check Complete Trigger */}
                          <button
                            type="button"
                            onClick={() =>
                              toggleCompleteMutation.mutate({
                                id: session._id,
                                completed: !isDone
                              })
                            }
                            className={`w-5.5 h-5.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                              isDone
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-white/20 hover:border-brand-400'
                            }`}
                          >
                            {isDone && <Check size={11} className="stroke-[3]" />}
                          </button>

                          <div className="flex-1 min-w-0">
                            <h4
                              className={`text-sm font-semibold text-white tracking-wide transition-all leading-snug ${
                                isDone ? 'line-through text-white/30' : ''
                              }`}
                            >
                              {session.title}
                            </h4>

                            {session.assignment && (
                              <div className="flex items-center gap-1 text-2xs text-brand-300 font-medium mt-1 uppercase tracking-wide">
                                <BookOpen size={10} />
                                <span className="truncate max-w-[180px]">{session.assignment.title}</span>
                                <span className="text-white/20">|</span>
                                <span className="text-white/40">{session.assignment.subject}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Delete session trigger */}
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session._id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-white/30 hover:text-red-400 transition-opacity flex-shrink-0"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="border-t border-surface-dark-border/40 my-0.5" />

                      <div className="flex items-center justify-between gap-2 text-2xs flex-wrap">
                        {/* Time details and duration */}
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-white/50 font-semibold bg-white/5 border border-white/5 px-2 py-0.5 rounded-md">
                            <Clock size={10} />
                            {session.startTime} - {session.endTime}
                          </span>
                          <span className="text-white/40 font-semibold">
                            {session.durationHours} {session.durationHours === 1 ? 'hr' : 'hrs'}
                          </span>
                        </div>

                        {/* Priority Badge */}
                        <span className={`px-2 py-0.5 rounded-full border font-semibold ${pTheme.badge}`}>
                          {session.priority}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
