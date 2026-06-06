// ============================================================
// pages/NotFoundPage.jsx
// ============================================================
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center text-center px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-8xl font-display font-black text-gradient mb-4">404</h1>
        <h2 className="text-2xl font-display font-bold text-white mb-3">Page not found</h2>
        <p className="text-white/50 mb-8 max-w-sm mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link to="/dashboard">
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            className="btn-brand inline-flex items-center gap-2"
          >
            <Home size={18} /> Go to Dashboard
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}
