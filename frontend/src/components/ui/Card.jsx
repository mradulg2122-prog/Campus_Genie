// ============================================================
// components/ui/Card.jsx — Glass card container
// ============================================================
import { motion } from 'framer-motion';

export default function Card({
  children,
  className = '',
  elevated = false,
  hoverable = false,
  onClick,
  animate = true,
  delay = 0,
}) {
  const base = elevated ? 'glass-card-elevated' : 'glass-card';

  const content = (
    <div
      className={`
        ${base} p-6
        ${hoverable ? 'cursor-pointer hover:border-brand-500/30 hover:shadow-brand-sm transition-all duration-200' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );

  if (!animate) return content;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      {content}
    </motion.div>
  );
}

// ── Stat card variant ─────────────────────────────────────────
export function StatCard({ label, value, icon, trend, color = 'brand', delay = 0 }) {
  const colors = {
    brand:  'text-brand-400 bg-brand-500/10 border-brand-500/20',
    accent: 'text-accent-400 bg-accent-500/10 border-accent-500/20',
    success:'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    warning:'text-amber-400 bg-amber-500/10 border-amber-500/20',
  };

  return (
    <Card delay={delay} elevated>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-white/40 mb-1">{label}</p>
          <p className="text-2xl font-display font-bold text-white">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 ${trend.positive ? 'text-emerald-400' : 'text-red-400'}`}>
              {trend.positive ? '↑' : '↓'} {trend.text}
            </p>
          )}
        </div>
        {icon && (
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${colors[color]}`}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
