// src/App.tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import type { Role } from '@/types';

// Layouts
import { AppLayout } from '@/components/AppLayout';

// Pages
import { LoginPage } from '@/pages/Login';

// Employee
import { EmployeeDashboard } from '@/pages/employee/Dashboard';
import { GoalSheetPage } from '@/pages/employee/GoalSheet';
import { CheckInPage } from '@/pages/employee/CheckIn';

// Manager
import { ManagerDashboard } from '@/pages/manager/Dashboard';
import { TeamGoalsPage } from '@/pages/manager/TeamGoals';
import { ManagerCheckinPage } from '@/pages/manager/ManagerCheckin';

// Admin
import { AdminDashboard } from '@/pages/admin/Dashboard';
import { AuditLogPage } from '@/pages/admin/AuditLog';
import { UsersPage } from '@/pages/admin/Users';
import { AnalyticsPage } from '@/pages/admin/Analytics';

// ─── Route Guard ──────────────────────────────────────────────────────────────
function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={getDefaultPath(user.role)} replace />;
  }

  return <>{children}</>;
}

function getDefaultPath(role: Role): string {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'MANAGER') return '/manager/dashboard';
  return '/employee/dashboard';
}

// ─── Root redirect based on role ─────────────────────────────────────────────
function RootRedirect() {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={getDefaultPath(user!.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<RootRedirect />} />

      {/* ── Employee Routes ─────────────────────────────────────── */}
      <Route
        path="/employee"
        element={
          <RequireAuth roles={['EMPLOYEE', 'MANAGER', 'ADMIN']}>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<EmployeeDashboard />} />
        <Route path="goal-sheet" element={<GoalSheetPage />} />
        <Route path="check-in" element={<CheckInPage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* ── Manager Routes ──────────────────────────────────────── */}
      <Route
        path="/manager"
        element={
          <RequireAuth roles={['MANAGER', 'ADMIN']}>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<ManagerDashboard />} />
        <Route path="team-goals" element={<TeamGoalsPage />} />
        <Route path="check-ins" element={<ManagerCheckinPage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* ── Admin Routes ────────────────────────────────────────── */}
      <Route
        path="/admin"
        element={
          <RequireAuth roles={['ADMIN']}>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="audit-log" element={<AuditLogPage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
