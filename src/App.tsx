import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/components/Toast';
import { FullPageSpinner } from '@/components/ui/Spinner';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/pages/auth/LoginPage';
import SignUpPage from '@/pages/auth/SignUpPage';
import DashboardPage from '@/pages/app/DashboardPage';
import ClassesPage from '@/pages/app/ClassesPage';
import WorkoutsPage from '@/pages/app/WorkoutsPage';
import ProgressPage from '@/pages/app/ProgressPage';
import PlansPage from '@/pages/app/PlansPage';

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
      <Routes>
        <Route index element={<DashboardPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="workouts" element={<WorkoutsPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </AppLayout>
  );
}

function AppRoutes() {
  const { session, loading } = useAuth();

  if (loading) {
    return <FullPageSpinner label="Carregando GymFlow..." />;
  }

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/app" replace /> : <LoginPage />} />
      <Route path="/signup" element={session ? <Navigate to="/app" replace /> : <SignUpPage />} />
      <Route path="/app/*" element={<ProtectedRoutes />} />
      <Route path="*" element={<Navigate to={session ? '/app' : '/login'} replace />} />
    </Routes>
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
