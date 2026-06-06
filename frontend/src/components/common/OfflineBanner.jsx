import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi, AlertTriangle } from 'lucide-react';
import useOffline from '../../hooks/useOffline';

export default function OfflineBanner() {
  const isOffline = useOffline();
  const [showOnlineStatus, setShowOnlineStatus] = useState(false);
  const [previousOffline, setPreviousOffline] = useState(false);

  useEffect(() => {
    if (isOffline) {
      setPreviousOffline(true);
    } else if (previousOffline && !isOffline) {
      // Transitioned from offline to online
      setShowOnlineStatus(true);
      const timer = setTimeout(() => {
        setShowOnlineStatus(false);
        setPreviousOffline(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOffline, previousOffline]);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-md pointer-events-auto"
        >
          <div className="flex items-center gap-3 px-4 py-3 bg-red-500/10 border border-red-500/25 backdrop-blur-md rounded-xl shadow-lg shadow-red-950/20 text-red-300">
            <div className="flex-shrink-0 w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center">
              <WifiOff size={16} className="text-red-400" />
            </div>
            <div className="flex-grow">
              <h4 className="text-xs font-bold text-white tracking-wide">You are offline</h4>
              <p className="text-[10px] text-white/70">Changes you make might not sync with the cloud.</p>
            </div>
            <div className="flex-shrink-0 animate-pulse">
              <AlertTriangle size={14} className="text-red-400" />
            </div>
          </div>
        </motion.div>
      )}

      {showOnlineStatus && !isOffline && (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-sm pointer-events-auto"
        >
          <div className="flex items-center gap-3 px-4 py-3 bg-emerald-500/10 border border-emerald-500/25 backdrop-blur-md rounded-xl shadow-lg shadow-emerald-950/20 text-emerald-300">
            <div className="flex-shrink-0 w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
              <Wifi size={16} className="text-emerald-400" />
            </div>
            <div className="flex-grow">
              <h4 className="text-xs font-bold text-white tracking-wide">Connection restored</h4>
              <p className="text-[10px] text-white/70">You are back online. System is synced.</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
