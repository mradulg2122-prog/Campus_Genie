// ============================================================
// layouts/DashboardLayout.jsx — Main app shell with sidebar + bottom nav
// ============================================================
import { Outlet } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '@components/navigation/Sidebar.jsx';
import Topbar from '@components/navigation/Topbar.jsx';
import BottomNav from '@components/navigation/BottomNav.jsx';
import useUIStore from '@store/uiStore.js';

export default function DashboardLayout() {
  const { isSidebarOpen, isSidebarCollapsed } = useUIStore();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const sidebarWidth = isMobile ? 0 : isSidebarCollapsed ? 72 : 256;

  return (
    <div className="flex h-screen bg-surface-dark overflow-hidden relative">
      {/* Sidebar (Desktop/Mobile Side Drawer) */}
      <Sidebar isMobile={isMobile} />

      {/* Floating Bottom Nav (Mobile/Tablet Screen) */}
      <BottomNav />

      {/* Mobile drawer overlay */}
      <AnimatePresence>
        {isMobile && isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => useUIStore.getState().setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main content */}
      <motion.div
        className="flex-1 flex flex-col min-w-0 overflow-hidden"
        animate={{ marginLeft: isMobile ? 0 : sidebarWidth }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Top bar */}
        <Topbar />

        {/* Page content */}
        <main className={`flex-1 overflow-y-auto ${isMobile ? 'pb-28' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={window.location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </motion.div>
    </div>
  );
}
