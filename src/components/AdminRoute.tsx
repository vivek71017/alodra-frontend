import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, role, status } = useAuth();

  if (status === "checking" || status === "idle") {
    return <div className="max-w-6xl mx-auto px-5 py-24 text-center text-muted">Checking your session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role !== "ADMIN") {
    // Deliberately routes to home rather than a "not authorized" page — this app has no
    // legitimate reason to confirm to a non-admin that an /admin section even exists.
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
