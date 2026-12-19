import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isGuest } from "../lib/api";
import Button from "./Button";
import Card from "./Card";

// Full-screen glowing spinner shown while we check if the user is logged in
function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center" role="status" aria-label="Loading">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-surface-2 border-t-primary shadow-glow" />
    </div>
  );
}

// Shown when we couldn't ask the server who is logged in (no internet, or the server is down).
// Sending the user to /login here would make it look like they were logged out.
function ServerUnreachable() {
  const { retrySession } = useAuth();
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <Card className="w-full max-w-md p-8 text-center">
        <div role="alert">
          <h1 className="text-2xl font-extrabold tracking-tight">Can’t reach the server</h1>
          <p className="mt-2 text-sm text-muted">
            Check your internet connection and try again. This doesn’t log you out.
          </p>
        </div>
        <Button className="mt-6" onClick={retrySession}>
          Retry
        </Button>
      </Card>
    </main>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, offline, loggedOut } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (user) return <>{children}</>;
  if (loggedOut) return <Navigate to="/" replace />;
  if (offline) return <ServerUnreachable />;
  return <Navigate to="/login" replace />;
}

export const OnboardingRoute = ProtectedRoute;

// Log in / Sign up pages. A guest may open them too: Sign up then saves the guest's progress.
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading, offline, loggedOut } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (user && !isGuest(user)) return <Navigate to="/dashboard" replace />;
  if (offline && !loggedOut) return <ServerUnreachable />;
  return <>{children}</>;
}
