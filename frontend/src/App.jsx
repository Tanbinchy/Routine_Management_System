import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import LoginPage        from './pages/auth/LoginPage';
import DashboardPage    from './pages/admin/DashboardPage';
import TeachersPage     from './pages/admin/TeachersPage';
import CoursesPage      from './pages/admin/CoursesPage';
import RoomsPage        from './pages/admin/RoomsPage';
import BatchesPage      from './pages/admin/BatchesPage';
import ConstraintsPage  from './pages/admin/ConstraintsPage';
import SchedulesPage    from './pages/admin/SchedulesPage';
import ScheduleViewPage from './pages/admin/ScheduleViewPage';
import AdminLayout      from './components/layout/AdminLayout';

const ProtectedRoute = ({ children }) => {
  const { admin, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f7ee]">
      <div className="w-7 h-7 border-2 border-brand-navy/20 border-t-brand-navy rounded-full animate-spin" />
    </div>
  );
  return admin ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  const { admin } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={admin ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"    element={<DashboardPage />} />
        <Route path="teachers"     element={<TeachersPage />} />
        <Route path="courses"      element={<CoursesPage />} />
        <Route path="rooms"        element={<RoomsPage />} />
        <Route path="batches"      element={<BatchesPage />} />
        <Route path="constraints"  element={<ConstraintsPage />} />
        <Route path="schedules"    element={<SchedulesPage />} />
        <Route path="schedules/:id" element={<ScheduleViewPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#fff',
              color: '#28396C',
              border: '1px solid #EAE6BC',
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'DM Sans, sans-serif',
            },
            success: { iconTheme: { primary: '#B5E18B', secondary: '#28396C' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
