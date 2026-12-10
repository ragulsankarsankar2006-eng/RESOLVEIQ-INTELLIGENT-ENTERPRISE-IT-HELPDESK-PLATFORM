import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/common/RoleRoute';
import AppLayout from './components/layout/AppLayout';
import { getRoleHomeRoute } from './utils/formatters';

import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeManagementPage from './pages/EmployeeManagementPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import CreateTicketPage from './pages/CreateTicketPage';
import MyTicketsPage from './pages/MyTicketsPage';
import TicketDetailsPage from './pages/TicketDetailsPage';
import EngineerDashboard from './pages/EngineerDashboard';
import ManageTicketsPage from './pages/ManageTicketsPage';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={getRoleHomeRoute(user?.role)} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/tickets/:id" element={<TicketDetailsPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route element={<AppLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/employees" element={<EmployeeManagementPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['EMPLOYEE', 'ADMIN']} />}>
              <Route element={<AppLayout />}>
                <Route path="/employee" element={<EmployeeDashboard />} />
                <Route path="/tickets/new" element={<CreateTicketPage />} />
                <Route path="/my-tickets" element={<MyTicketsPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ENGINEER']} />}>
              <Route element={<AppLayout />}>
                <Route path="/engineer" element={<EngineerDashboard />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ENGINEER', 'ADMIN']} />}>
              <Route element={<AppLayout />}>
                <Route path="/manage-tickets" element={<ManageTicketsPage />} />
              </Route>
            </Route>

            <Route path="/" element={<RootRedirect />} />
            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
