// ============================================================
// components/ui/Button.jsx — Reusable button variants
// ============================================================
import { motion } from 'framer-motion';
import LoadingSpinner from './LoadingSpinner.jsx';

const variants = {
  brand:   'bg-gradient-brand text-white shadow-brand-md hover:shadow-brand-lg',
  ghost:   'border border-brand-500/30 text-brand-300 hover:bg-brand-500/10 hover:border-brand-400/50',
  danger:  'bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30',
  muted:   'bg-white/5 border border-surface-dark-border text-white/60 hover:bg-white/10 hover:text-white',
  success: 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30',
};

const sizes = {
  sm:  'px-3 py-1.5 text-xs rounded-lg',
  md:  'px-5 py-2.5 text-sm rounded-xl',
  lg:  'px-7 py-3.5 text-base rounded-xl',
  xl:  'px-8 py-4 text-lg rounded-2xl',
  icon: 'p-2.5 rounded-xl',
};

export default function Button({
  children,
  variant = 'brand',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  onClick,
  type = 'button',
  fullWidth = false,
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.97 }}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold
        transition-all duration-200 focus:outline-none focus-visible:ring-2
        focus-visible:ring-brand-500/50 disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {isLoading ? (
        <LoadingSpinner size="sm" label="" />
      ) : (
        leftIcon && <span className="flex-shrink-0">{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </motion.button>
  );
}
