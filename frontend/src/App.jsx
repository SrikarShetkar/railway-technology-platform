import { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import DashboardLayout from './layouts/DashboardLayout';
const HomePage = lazy(() => import('./pages/HomePage'));
const GlobalTechnologiesPage = lazy(() => import('./pages/GlobalTechnologiesPage'));
const TechnologyDetailPage = lazy(() => import('./pages/TechnologyDetailPage'));
const IndiaProgressPage = lazy(() => import('./pages/IndiaProgressPage'));
const FutureInnovationsPage = lazy(() => import('./pages/FutureInnovationsPage'));
const AnalyticsDashboardPage = lazy(() => import('./pages/AnalyticsDashboardPage'));
const DigitalTwinPage = lazy(() => import('./pages/DigitalTwinPage'));
const ComparisonPage = lazy(() => import('./pages/ComparisonPage'));
const ResearchPage = lazy(() => import('./pages/ResearchPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/technologies" element={<GlobalTechnologiesPage />} />
              <Route path="/technologies/:id" element={<TechnologyDetailPage />} />
              <Route path="/india-progress" element={<IndiaProgressPage />} />
              <Route path="/future" element={<FutureInnovationsPage />} />
              <Route path="/analytics" element={<AnalyticsDashboardPage />} />
              <Route path="/digital-twin" element={<DigitalTwinPage />} />
              <Route path="/compare" element={<ComparisonPage />} />
              <Route path="/research" element={<ResearchPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

