// ============================================================
// components/auth/ProtectedRoute.jsx
// Shows a loading screen while auth hydration is in progress,
// then either renders children or redirects to /login.
// ============================================================
import { Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import useAuthStore from '@store/authStore.js';

function HydrationLoader() {
  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-5"
      >
        {/* Animated logo */}
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-16 h-16 bg-gradient-brand rounded-2xl flex items-center justify-center shadow-brand-lg"
        >
          <GraduationCap size={32} className="text-white" />
        </motion.div>

        {/* Shimmer bar */}
        <div className="w-48 h-1.5 rounded-full bg-surface-dark-card overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-brand"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: '60%' }}
          />
        </div>

        <p className="text-white/40 text-sm font-medium">Loading your workspace…</p>
      </motion.div>
    </div>
  );
}

export default function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const location = useLocation();

  // Still verifying the persisted token → show loader
  if (!isHydrated) {
    return <HydrationLoader />;
  }

  // Hydration complete but not authenticated → redirect
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
