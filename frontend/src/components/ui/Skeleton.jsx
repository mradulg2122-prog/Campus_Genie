
/**
 * Reusable premium skeleton loader component with shimmering pulse effect.
 */
export function Skeleton({ className = '', variant = 'text', width, height }) {
  const styles = {
    width: width || undefined,
    height: height || undefined,
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'circle':
        return 'rounded-full';
      case 'card':
        return 'rounded-2xl';
      case 'text':
      default:
        return 'rounded-md h-4';
    }
  };

  return (
    <div
      style={styles}
      className={`animate-pulse bg-white/5 border border-white/5 relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent ${getVariantClasses()} ${className}`}
    />
  );
}

/**
 * High-fidelity Skeleton loader matching the Kanban Board workspace
 */
export function AssignmentBoardSkeleton() {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top statistics skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} variant="card" className="h-24 w-full" />
        ))}
      </div>

      {/* Kanban columns skeleton */}
      <div className="flex flex-col lg:flex-row gap-6 w-full mt-4">
        {[...Array(3)].map((_, colIdx) => (
          <div
            key={colIdx}
            className="flex-1 min-w-[310px] flex flex-col gap-4 p-4 rounded-2xl border border-surface-dark-border bg-surface-dark-card/10"
          >
            {/* Column Title */}
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2">
                <Skeleton variant="circle" className="w-3 h-3" />
                <Skeleton variant="text" className="w-24 h-4" />
              </div>
              <Skeleton variant="circle" className="w-6 h-5 rounded-full" />
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-3 min-h-[300px]">
              {[...Array(colIdx === 0 ? 2 : colIdx === 1 ? 3 : 1)].map((_, cardIdx) => (
                <div
                  key={cardIdx}
                  className="glass-card p-4 border-surface-dark-border/40 bg-surface-dark-card/25 flex flex-col gap-3"
                >
                  <div className="flex justify-between items-center">
                    <Skeleton variant="text" className="w-16 h-4" />
                    <Skeleton variant="text" className="w-8 h-4" />
                  </div>
                  <Skeleton variant="text" className="w-3/4 h-5" />
                  <Skeleton variant="text" className="w-full h-3" />
                  <Skeleton variant="text" className="w-2/3 h-3" />
                  <div className="border-t border-surface-dark-border/40 my-1" />
                  <div className="flex justify-between items-center">
                    <Skeleton variant="text" className="w-14 h-4 rounded-full" />
                    <Skeleton variant="text" className="w-20 h-3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * General List Page Loader Skeleton
 */
export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex justify-between items-center mb-4">
        <Skeleton variant="text" className="w-48 h-8" />
        <Skeleton variant="text" className="w-28 h-10" />
      </div>
      <div className="flex flex-col gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} variant="card" className="h-20 w-full" />
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton loader for the Assignment Scanner preview card
 */
export function ScannerPreviewSkeleton() {
  return (
    <div className="glass-card p-6 border-white/10 flex flex-col gap-6 w-full animate-pulse">
      <div className="flex flex-col gap-2">
        <Skeleton variant="text" className="w-24 h-4" />
        <Skeleton variant="card" className="w-full h-11" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="w-20 h-4" />
          <Skeleton variant="card" className="w-full h-11" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="w-20 h-4" />
          <Skeleton variant="card" className="w-full h-11" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="w-20 h-4" />
          <Skeleton variant="card" className="w-full h-11" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="w-20 h-4" />
          <Skeleton variant="card" className="w-full h-11" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Skeleton variant="text" className="w-24 h-4" />
        <Skeleton variant="card" className="w-full h-24" />
      </div>

      <div className="flex flex-col gap-3">
        <Skeleton variant="text" className="w-32 h-4" />
        {[...Array(3)].map((_, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <Skeleton variant="circle" className="w-4 h-4" />
            <Skeleton variant="text" className="w-3/4 h-4" />
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-surface-dark-border/40 mt-2">
        <Skeleton variant="card" className="w-24 h-10" />
        <Skeleton variant="card" className="w-32 h-10" />
      </div>
    </div>
  );
}
