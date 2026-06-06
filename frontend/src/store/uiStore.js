// ============================================================
// store/uiStore.js — Global UI state (sidebar, modals, theme)
// ============================================================
import { create } from 'zustand';

const useUIStore = create((set) => ({
  // Sidebar
  isSidebarOpen: true,
  isSidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  toggleSidebarCollapse: () => set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),

  // Active page title
  pageTitle: 'Dashboard',
  setPageTitle: (title) => set({ pageTitle: title }),

  // Global loading overlay
  isGlobalLoading: false,
  setGlobalLoading: (loading) => set({ isGlobalLoading: loading }),

  // Command palette
  isCommandPaletteOpen: false,
  toggleCommandPalette: () => set((s) => ({ isCommandPaletteOpen: !s.isCommandPaletteOpen })),
}));

export default useUIStore;
