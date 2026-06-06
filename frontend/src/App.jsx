// ============================================================
// App.jsx — Root component with routing
// Triggers auth hydration on first mount.
// ============================================================
import React, { useEffect, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Layouts
import DashboardLayout from '@layouts/DashboardLayout.jsx';
import AuthLayout from '@layouts/AuthLayout.jsx';

// Pages - Lazy loaded
const LandingPage = React.lazy(() => import('@pages/LandingPage.jsx'));
const LoginPage = React.lazy(() => import('@pages/auth/LoginPage.jsx'));
const RegisterPage = React.lazy(() => import('@pages/auth/RegisterPage.jsx'));
const DashboardPage = React.lazy(() => import('@pages/dashboard/DashboardPage.jsx'));
const NotesPage = React.lazy(() => import('@pages/notes/NotesPage.jsx'));
const OCRPage = React.lazy(() => import('@pages/ocr/OCRPage.jsx'));
const AssignmentScannerPage = React.lazy(() => import('@pages/ocr/AssignmentScannerPage.jsx'));
const AIAssistantPage = React.lazy(() => import('@pages/ai/AIAssistantPage.jsx'));
const PlannerPage = React.lazy(() => import('@pages/planner/PlannerPage.jsx'));
const AssignmentsPage = React.lazy(() => import('@pages/assignments/AssignmentsPage.jsx'));
const ProfilePage = React.lazy(() => import('@pages/profile/ProfilePage.jsx'));
const NotFoundPage = React.lazy(() => import('@pages/NotFoundPage.jsx'));

// Auth guard
import ProtectedRoute from '@components/auth/ProtectedRoute.jsx';

// Store
import useAuthStore from '@store/authStore.js';

// Common components
import OfflineBanner from '@components/common/OfflineBanner.jsx';
import { PageLoader } from '@components/ui/LoadingSpinner.jsx';

function App() {
  const hydrateAuth = useAuthStore((s) => s.hydrateAuth);

  // On first mount, verify the persisted token against the server.
  // This runs once — before any ProtectedRoute renders children.
  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  return (
    <>
      <OfflineBanner />
      <AnimatePresence mode="wait">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Protected dashboard routes */}
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/ocr" element={<OCRPage />} />
              <Route path="/ai" element={<AIAssistantPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/assignments" element={<AssignmentsPage />} />
              <Route path="/scanner" element={<AssignmentScannerPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* Fallbacks */}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </>
  );
}

export default App;
