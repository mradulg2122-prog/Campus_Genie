// ============================================================
// layouts/AuthLayout.jsx — Centered auth pages layout
// ============================================================
import { Outlet, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '@store/authStore.js';

export default function AuthLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Redirect already-logged-in users
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-surface-dark flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-surface-dark items-center justify-center p-12">
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-brand-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-accent-500/20 rounded-full blur-3xl" />

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 text-center"
        >
          {/* Logo */}
          <div className="w-20 h-20 bg-gradient-brand rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-brand-lg">
            <span className="text-4xl">🎓</span>
          </div>
          <h1 className="text-4xl font-display font-bold text-white mb-3">CampusGenie</h1>
          <p className="text-brand-200 text-lg mb-10 max-w-sm mx-auto">
            Your AI-powered student operating system. Study smarter, not harder.
          </p>

          {/* Feature pills */}
          <div className="flex flex-col gap-3 text-left max-w-xs mx-auto">
            {[
              { icon: '🤖', text: 'AI Chat & Explanations' },
              { icon: '📷', text: 'OCR Note Scanning' },
              { icon: '📅', text: 'Smart Study Planner' },
              { icon: '📝', text: 'Intelligent Notes' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 glass-card px-4 py-3">
                <span className="text-xl">{f.icon}</span>
                <span className="text-white/80 text-sm font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-gradient-brand rounded-xl flex items-center justify-center">
              <span className="text-xl">🎓</span>
            </div>
            <span className="text-xl font-display font-bold text-white">CampusGenie</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Outlet />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
