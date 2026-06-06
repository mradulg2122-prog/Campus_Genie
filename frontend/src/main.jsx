import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from '@tanstack/react-query';
import { Toaster, toast } from 'react-hot-toast';
import App from './App.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import './index.css';

// ── TanStack Query client with global error hardening ───────────
const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // Skip showing toast if meta.disableToast is explicitly set
      if (query.meta?.disableToast) return;
      const message = error.response?.data?.message || error.message || 'Failed to fetch data';
      // Suppress network refresh errors or auth verification checks from showing aggressive popups
      if (query.queryKey[0] === 'auth-me' || error.response?.status === 401) return;
      toast.error(message);
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, variables, context, mutation) => {
      if (mutation.meta?.disableToast) return;
      const message = error.response?.data?.message || error.message || 'Operation failed';
      toast.error(message);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
      retry: (failureCount, error) => {
        // Do not retry on client errors (400, 401, 403, 404, etc.)
        if (error.response?.status && error.response.status < 500) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1a1730',
                color: '#f0edff',
                border: '1px solid #2e2a4a',
                borderRadius: '12px',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
              },
              success: {
                iconTheme: { primary: '#7c3aed', secondary: '#f0edff' },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#f0edff' },
              },
            }}
          />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
