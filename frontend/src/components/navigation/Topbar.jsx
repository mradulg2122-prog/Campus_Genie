// ============================================================
// components/navigation/Topbar.jsx
// ============================================================
import { Menu, Bell, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import useUIStore from '@store/uiStore.js';
import useAuthStore from '@store/authStore.js';

export default function Topbar() {
  const { toggleSidebar, pageTitle } = useUIStore();
  const user = useAuthStore((s) => s.user);

  return (
    <motion.header
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-16 flex items-center justify-between px-6 border-b border-surface-dark-border bg-surface-dark-card/80 backdrop-blur-sm flex-shrink-0 z-20"
    >
      {/* Left: menu + title */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-colors lg:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-display font-semibold text-white">{pageTitle}</h1>
      </div>

      {/* Right: search + notifications + avatar */}
      <div className="flex items-center gap-3">
        {/* Search hint */}
        <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-surface-dark-border text-white/40 text-sm hover:bg-white/8 transition-colors">
          <Search size={14} />
          <span>Search...</span>
          <kbd className="hidden md:block text-xs bg-white/10 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-400 rounded-full" />
        </button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-gradient-brand flex items-center justify-center shadow-brand-sm cursor-pointer">
          <span className="text-sm font-bold text-white">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </span>
        </div>
      </div>
    </motion.header>
  );
}
