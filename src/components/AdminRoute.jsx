import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { ShieldAlert } from "lucide-react";

export default function AdminRoute() {
  const { isAuthenticated, isLoadingAuth, authChecked, user } = useAuth();

  if (isLoadingAuth || !authChecked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "admin") {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-3 text-center px-6">
        <ShieldAlert className="w-12 h-12 text-destructive" />
        <h1 className="font-display text-2xl font-bold">Admin access only</h1>
        <p className="text-muted-foreground max-w-sm">
          Your account doesn't have admin permission. Ask a workspace admin to upgrade your role.
        </p>
      </div>
    );
  }

  return <Outlet />;
}