// ============================================================
// store/authStore.js — Zustand global auth state
// ============================================================
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authService } from '@services/auth.service.js';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      isHydrated: false,   // true once we've verified the token on app boot
      error: null,

      // ── Actions ───────────────────────────────────────────
      setAuth: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true, error: null }),

      clearAuth: () =>
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isHydrated: true, // still hydrated, just logged-out
        }),

      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      // ── Hydrate: verify persisted token on app start ────
      // Called once in App.jsx on mount. Hits GET /auth/me to
      // confirm the stored accessToken is still valid.
      hydrateAuth: async () => {
        const { accessToken, isAuthenticated } = get();

        // Nothing persisted → mark hydrated immediately
        if (!accessToken || !isAuthenticated) {
          set({ isHydrated: true });
          return;
        }

        try {
          const data = await authService.getMe();
          set({
            user: data.data?.user,
            isAuthenticated: true,
            isHydrated: true,
          });
        } catch {
          // Token invalid / expired → clear everything
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isHydrated: true,
          });
        }
      },

      // ── Async actions ─────────────────────────────────────
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const data = await authService.login(credentials);
          set({
            user: data.data?.user,
            accessToken: data.data?.accessToken,
            isAuthenticated: true,
            isHydrated: true,
            isLoading: false,
          });
          return data;
        } catch (error) {
          const message = error.response?.data?.message || 'Login failed';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const data = await authService.register(userData);
          set({
            user: data.data?.user,
            accessToken: data.data?.accessToken,
            isAuthenticated: true,
            isHydrated: true,
            isLoading: false,
          });
          return data;
        } catch (error) {
          const message = error.response?.data?.message || 'Registration failed';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } catch {
          // Logout locally even if API fails
        } finally {
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
          });
        }
      },

      updateUser: (updates) =>
        set((state) => ({ user: { ...state.user, ...updates } })),

      refreshAccessToken: async () => {
        try {
          const data = await authService.refresh();
          set({ accessToken: data.data?.accessToken });
          return data.data?.accessToken;
        } catch {
          get().clearAuth();
          return null;
        }
      },
    }),
    {
      name: 'campusgenie-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
