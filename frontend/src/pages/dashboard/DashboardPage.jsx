// ============================================================
// pages/dashboard/DashboardPage.jsx
// ============================================================
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Camera, Bot, Sparkles, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@store/authStore.js';
import useUIStore from '@store/uiStore.js';
import { StatCard } from '@components/ui/Card.jsx';

const quickActions = [
  { icon: '📷', label: 'Scan a Note', desc: 'Upload & extract text via OCR', path: '/ocr', color: 'from-violet-500 to-purple-600' },
  { icon: '🤖', label: 'Ask AI',      desc: 'Chat with your AI tutor',        path: '/ai',    color: 'from-cyan-500 to-blue-600' },
  { icon: '📝', label: 'New Note',    desc: 'Create & organize notes',        path: '/notes', color: 'from-emerald-500 to-teal-600' },
  { icon: '📅', label: 'Plan Study',  desc: 'AI-powered study schedule',      path: '/planner', color: 'from-orange-500 to-amber-600' },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { setPageTitle } = useUIStore();
  const navigate = useNavigate();

  useEffect(() => { setPageTitle('Dashboard'); }, [setPageTitle]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="page-container space-y-8">
      {/* Hero greeting */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden glass-card-elevated p-8 rounded-3xl"
      >
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-glow opacity-40 pointer-events-none" />
        <div className="relative z-10">
          <p className="text-white/50 text-sm mb-1">{greeting()},</p>
          <h1 className="text-3xl font-display font-bold text-white mb-2">
            {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-white/50 max-w-lg">
            Your AI academic assistant is ready. What would you like to work on today?
          </p>
          {user?.university && (
            <span className="mt-3 inline-block badge-brand">
              🏛️ {user.university}
            </span>
          )}
        </div>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Notes Created"    value="0"  icon={<FileText size={20} />}   color="brand"   delay={0.05} />
        <StatCard label="OCR Scans"        value="0"  icon={<Camera size={20} />}    color="accent"  delay={0.10} />
        <StatCard label="AI Chats"         value="0"  icon={<Bot size={20} />}       color="success" delay={0.15} />
        <StatCard label="Tasks Complete"   value="0"  icon={<CheckCircle size={20} />} color="warning" delay={0.20} />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Sparkles size={20} className="text-brand-400" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, i) => (
            <motion.button
              key={action.path}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(action.path)}
              className="glass-card p-5 text-left hover:border-brand-500/30 transition-all duration-200 group"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-200`}>
                {action.icon}
              </div>
              <p className="font-semibold text-white text-sm mb-1">{action.label}</p>
              <p className="text-white/40 text-xs">{action.desc}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recent activity placeholder */}
      <div>
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Clock size={20} className="text-brand-400" />
          Recent Activity
        </h2>
        <div className="glass-card p-8 text-center">
          <div className="w-16 h-16 bg-brand-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp size={28} className="text-brand-400" />
          </div>
          <h3 className="text-white font-semibold mb-2">No activity yet</h3>
          <p className="text-white/40 text-sm max-w-xs mx-auto">
            Start by scanning a note, chatting with AI, or creating your first study plan.
          </p>
        </div>
      </div>
    </div>
  );
}
