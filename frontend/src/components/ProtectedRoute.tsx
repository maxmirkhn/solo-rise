// Route guards (used in App.tsx):
//   <ProtectedRoute>  — logged in AND onboarding finished.  Logged out → /login, not onboarded → /onboarding
//   <OnboardingRoute> — logged in but onboarding NOT finished. Logged out → /login, already done → /dashboard
//   <GuestRoute>      — logged out only (for /login and /signup). Logged in → /dashboard
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Full-screen glowing spinner shown while we check if the user is logged in
function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center" role="status" aria-label="Loading">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-surface-2 border-t-primary shadow-glow" />
    </div>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.profile?.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

export function OnboardingRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.profile?.onboarded) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  // Already logged in → go to the app (ProtectedRoute then decides dashboard vs onboarding)
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
