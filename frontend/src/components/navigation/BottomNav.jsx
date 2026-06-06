// ============================================================
// components/navigation/BottomNav.jsx — Floating Mobile Menu
// ============================================================
import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FolderKanban, ScanLine, Calendar, User
} from 'lucide-react';

const mobileNavItems = [
  { path: '/dashboard',   icon: LayoutDashboard, label: 'Home' },
  { path: '/assignments', icon: FolderKanban,    label: 'Kanban' },
  { path: '/scanner',     icon: ScanLine,        label: 'Scanner' },
  { path: '/planner',     icon: Calendar,        label: 'Planner' },
  { path: '/profile',     icon: User,            label: 'Profile' },
];

export default function BottomNav() {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  // Detect virtual keyboard to auto-hide bottom navigation
  useEffect(() => {
    const handleResize = () => {
      if (window.visualViewport) {
        // A visual height less than 78% of window innerHeight indicates keyboard open
        setIsKeyboardOpen(window.visualViewport.height < window.innerHeight * 0.78);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
      // Run once
      handleResize();
    }

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {!isKeyboardOpen && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="fixed bottom-5 left-1/2 transform -translate-x-1/2 z-40 w-[90%] max-w-md pointer-events-auto lg:hidden"
        >
          {/* Glassmorphic AMOLED Container with neon border & shadow glow */}
          <div className="flex items-center justify-around px-4 py-3 bg-black/60 border border-white/10 backdrop-blur-xl rounded-2xl shadow-[0_4px_30px_rgba(124,58,237,0.15)] glow-brand/10">
            {mobileNavItems.map(({ path, icon: Icon, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1.5 py-1 px-3.5 rounded-xl transition-all duration-300 relative group
                  ${isActive ? 'text-brand-300 font-bold' : 'text-white/40 hover:text-white/60'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active Background Glow */}
                    {isActive && (
                      <motion.div
                        layoutId="mobileActiveBack"
                        className="absolute inset-0 bg-brand-500/10 border border-brand-500/20 rounded-xl -z-10"
                        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      />
                    )}

                    <Icon
                      size={20}
                      className={`transition-transform duration-300 group-active:scale-90 ${
                        isActive ? 'text-brand-400 drop-shadow-[0_0_8px_#8a5cf6]' : ''
                      }`}
                    />
                    
                    <span className="text-[10px] tracking-wide font-medium font-sans">
                      {label}
                    </span>

                    {/* Miniature dot indicator */}
                    {isActive && (
                      <motion.span
                        layoutId="mobileActiveDot"
                        className="w-1 h-1 rounded-full bg-brand-400 absolute -bottom-1"
                        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
