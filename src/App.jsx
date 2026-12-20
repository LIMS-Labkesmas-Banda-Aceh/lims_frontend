import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { Toaster } from "@/components/ui/toast";

import LandingPage from "./features/landing/pages/LandingPage";
import DataManagement from "./features/data-management/pages/DataManagement";
import MasterPemeriksaan from "./features/master-pemeriksaan/pages/MasterPemeriksaanPage";
import PublicTrackingPage from "./pages/PublicTracking";
import PublicAmbilBarang from "./pages/PublicAmbilBarang";
import VerifyLHU from "./pages/VerifyLHU";

import Login from "./features/auth/pages/login";
import Dashboard from "./pages/Dashboard";

import RegistrationPage from "./features/registration/pages/RegistrationMainPage";
import RegistrationEdit from "./features/registration/components/RegistrationEdit";
import LogsPage from "./features/auditlogs/pages/LogsPage";

import ValidationQueue from "@/pages/ValidationQueue";

// Import Konfigurasi Role Access
import { ROLE_PAGE_ACCESS } from "./config/roleAccess";

// ProtectedRoute yang Otomatis Membaca Akses dari Role User
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-4">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const userRoles = user?.roles || (user?.role ? [user.role] : []);
  const currentPath = location.pathname;

  // Cek apakah user berhak mengakses path ini berdasarkan daftar role-nya
  const hasAccess = userRoles.some((role) => {
    const allowedPaths = ROLE_PAGE_ACCESS[role] || [];

    // Jika role punya akses wildcard '*' (admin)
    if (allowedPaths.includes("*")) return true;

    return allowedPaths.some(
      (allowedPath) =>
        currentPath === allowedPath ||
        currentPath.startsWith(`${allowedPath}/`),
    );
  });

  if (!hasAccess) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-4">Loading...</div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/cek-status" element={<PublicTrackingPage />} />
          <Route path="/ambil-barang" element={<PublicAmbilBarang />} />
          <Route path="/verifikasi/:no_reg/:token" element={<VerifyLHU />} />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/data-management"
            element={
              <ProtectedRoute>
                <DataManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/master/pemeriksaan"
            element={
              <ProtectedRoute>
                <MasterPemeriksaan />
              </ProtectedRoute>
            }
          />

          <Route
            path="/registrations"
            element={
              <ProtectedRoute>
                <RegistrationPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/registrations/edit/:id"
            element={
              <ProtectedRoute>
                <RegistrationEdit />
              </ProtectedRoute>
            }
          />

          <Route
            path="/validation"
            element={
              <ProtectedRoute>
                <ValidationQueue />
              </ProtectedRoute>
            }
          />

          <Route
            path="/logs"
            element={
              <ProtectedRoute>
                <LogsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer position="top-right" autoClose={3000} />
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
