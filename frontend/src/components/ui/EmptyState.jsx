import Button from './Button.jsx';

/**
 * Reusable premium empty state component with configurable title, description, icon and action CTA.
 */
export default function EmptyState({
  title,
  description,
  icon: Icon,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`glass-card bg-surface-dark-card/25 border-dashed border-white/5 py-12 px-6 flex flex-col items-center text-center justify-center transition-all duration-300 hover:border-brand-500/10 ${className}`}
    >
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-white/40 mb-4 transition-all duration-300 group-hover:scale-105">
          <Icon size={24} className="stroke-[1.5]" />
        </div>
      )}

      <h3 className="font-display font-semibold text-white text-base tracking-wide mb-1.5">
        {title}
      </h3>

      <p className="text-white/40 text-xs max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm" variant="brand" className="px-4 py-2 font-medium text-xs">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
