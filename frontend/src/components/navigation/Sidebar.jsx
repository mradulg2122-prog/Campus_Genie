// ============================================================
// components/navigation/Sidebar.jsx
// ============================================================
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Camera, Bot, Calendar, FolderKanban,
  User, LogOut, ChevronLeft, ChevronRight, GraduationCap, Menu, ScanLine
} from 'lucide-react';
import useAuthStore from '@store/authStore.js';
import useUIStore from '@store/uiStore.js';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/notes',       icon: FileText,        label: 'Notes' },
  { path: '/ocr',         icon: Camera,          label: 'Scan Notes' },
  { path: '/scanner',     icon: ScanLine,        label: 'AI Scanner' },
  { path: '/ai',          icon: Bot,             label: 'AI Assistant' },
  { path: '/planner',     icon: Calendar,        label: 'Planner' },
  { path: '/assignments', icon: FolderKanban,    label: 'Kanban Workspace' },
  { path: '/profile',     icon: User,            label: 'Profile' },
];

export default function Sidebar({ isMobile }) {
  const { isSidebarOpen, isSidebarCollapsed, toggleSidebarCollapse, setSidebarOpen } = useUIStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isVisible = isMobile ? isSidebarOpen : true;
  const collapsed = !isMobile && isSidebarCollapsed;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          initial={isMobile ? { x: -280 } : false}
          animate={{ x: 0 }}
          exit={isMobile ? { x: -280 } : {}}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`
            fixed top-0 left-0 h-full z-40 flex flex-col
            bg-surface-dark-card border-r border-surface-dark-border
            transition-all duration-300
            ${collapsed ? 'w-[72px]' : 'w-64'}
          `}
        >
          {/* Header */}
          <div className={`flex items-center h-16 px-4 border-b border-surface-dark-border ${collapsed ? 'justify-center' : 'justify-between'}`}>
            {!collapsed && (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-gradient-brand rounded-xl flex items-center justify-center shadow-brand-sm flex-shrink-0">
                  <GraduationCap size={18} className="text-white" />
                </div>
                <span className="font-display font-bold text-white text-lg">CampusGenie</span>
              </div>
            )}

            {!isMobile && (
              <button
                onClick={toggleSidebarCollapse}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
              >
                {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
            )}

            {isMobile && (
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg text-white/40 hover:text-white">
                <Menu size={18} />
              </button>
            )}
          </div>

          {/* Nav items */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide">
            {navItems.map(({ path, icon: Icon, label }) => (
              <NavLink
                key={path}
                to={path}
                onClick={() => isMobile && setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                  ${isActive
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30 shadow-brand-sm'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                  }
                  ${collapsed ? 'justify-center' : ''}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={18} className={isActive ? 'text-brand-400' : ''} />
                    {!collapsed && <span className="text-sm font-medium">{label}</span>}
                    {collapsed && (
                      <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-surface-dark-elevated border border-surface-dark-border rounded-lg text-xs font-medium text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-card-dark">
                        {label}
                      </div>
                    )}
                    {isActive && !collapsed && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute right-3 w-1.5 h-1.5 rounded-full bg-brand-400"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* User + Logout */}
          <div className="p-3 border-t border-surface-dark-border">
            {!collapsed && user && (
              <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-white/5">
                <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.name}</p>
                  <p className="text-xs text-white/40 truncate">{user.email}</p>
                </div>
              </div>
            )}
            <button
              onClick={handleLogout}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 ${collapsed ? 'justify-center' : ''}`}
            >
              <LogOut size={18} />
              {!collapsed && <span className="text-sm font-medium">Logout</span>}
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
