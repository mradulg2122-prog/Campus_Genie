// ============================================================
// components/ui/LoadingSpinner.jsx
// ============================================================
import { motion } from 'framer-motion';

export default function LoadingSpinner({ size = 'md', label = 'Loading...' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12', xl: 'w-16 h-16' };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <motion.div
        className={`${sizes[size]} rounded-full border-2 border-surface-dark-border border-t-brand-400`}
        animate={{ rotate: 360 }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      />
      {label && <p className="text-white/40 text-sm">{label}</p>}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <LoadingSpinner size="lg" label="Loading..." />
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div className="fixed inset-0 bg-surface-dark/80 backdrop-blur-sm flex items-center justify-center z-50">
      <LoadingSpinner size="xl" label="Please wait..." />
    </div>
  );
}
