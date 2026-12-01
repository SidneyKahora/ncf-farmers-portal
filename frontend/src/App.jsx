import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

/** Signed-in AND role = Admin or SuperAdmin. */
function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const location = useLocation();
  const hasAdminAccess = isAdmin || user?.role === 'Admin' || user?.role === 'SuperAdmin';

  if (!isAuthenticated || !hasAdminAccess) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

/** Login page for signed-out visitors only; signed-in admins go straight to /admin. */
function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const hasAdminAccess = isAdmin || user?.role === 'Admin' || user?.role === 'SuperAdmin';

  if (isAuthenticated && hasAdminAccess) {
    return <Navigate to="/admin" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* Admin Login */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />

      {/* Factory Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      {/* Catch-all: redirect unknown paths to the public landing page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}