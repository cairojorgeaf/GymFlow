import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/components/Toast';
import { FullPageSpinner } from '@/components/ui/Spinner';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import AppLayout from '@/components/layout/AppLayout';

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const SignUpPage = lazy(() => import('@/pages/auth/SignUpPage'));
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'));
const ClassesPage = lazy(() => import('@/pages/app/ClassesPage'));
const WorkoutsPage = lazy(() => import('@/pages/app/WorkoutsPage'));
const ProgressPage = lazy(() => import('@/pages/app/ProgressPage'));
const PlansPage = lazy(() => import('@/pages/app/PlansPage'));

function ProtectedRoutes() {
  const { session, loading } = useAuth();

  if (loading) {
    return <FullPageSpinner label="Carregando GymFlow..." />;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayout>
      <Suspense fallback={<FullPageSpinner label="Carregando..." />}>
        <Routes>
          <Route index element={<DashboardPage />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="workouts" element={<WorkoutsPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </Suspense>
    </AppLayout>
  );
}

function AppRoutes() {
  const { session, loading } = useAuth();

  if (loading) {
    return <FullPageSpinner label="Carregando GymFlow..." />;
  }

  return (
    <Suspense fallback={<FullPageSpinner label="Carregando GymFlow..." />}>
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/app" replace /> : <LoginPage />} />
        <Route path="/signup" element={session ? <Navigate to="/app" replace /> : <SignUpPage />} />
        <Route path="/app/*" element={<ProtectedRoutes />} />
        <Route path="*" element={<Navigate to={session ? '/app' : '/login'} replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
