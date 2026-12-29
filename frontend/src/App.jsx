import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";
import Login from "./pages/login";
import EmployeeDashboard from "./dashboards/employeedashboard";
import ManagerDashboard from "./dashboards/managerdashboard";
import AdminDashboard from "./dashboards/admindashboard";
import AppLayout from "./components/applayout";

function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("access_token");
  let user = null;
  try { user = JSON.parse(localStorage.getItem("user") || "null"); } catch { user = null; }
  if (!token || !user) return <Navigate to="/" replace />;
  if (allowedRole && user.role_id !== allowedRole) {
    const target = user.role_id === 1 ? "/admin" : user.role_id === 2 ? "/manager" : "/employee";
    return <Navigate to={target} replace />;
  }
  return children;
}

function DashboardShell({ children, role }) {
  const navigate = useNavigate();
  const [user] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  });
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };
  return <AppLayout user={user} role={role} onLogout={handleLogout}>{children}</AppLayout>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/employee" element={<ProtectedRoute allowedRole={3}><DashboardShell role="Employee"><EmployeeDashboard /></DashboardShell></ProtectedRoute>} />
        <Route path="/manager" element={<ProtectedRoute allowedRole={2}><DashboardShell role="Manager"><ManagerDashboard /></DashboardShell></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowedRole={1}><DashboardShell role="Admin"><AdminDashboard /></DashboardShell></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
