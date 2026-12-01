// App: the root component. Sets up login state (AuthProvider) and the pages (routes).
//
//   /            Landing page     (everyone)
//   /login       Log in           (only when logged out)
//   /signup      Sign up          (only when logged out)
//   /onboarding  Create your hero (logged in, profile not finished)
//   /dashboard   Home             (logged in + onboarded)
//   /quests      Quest board      (logged in + onboarded)
//   /stats       Stats + streak   (logged in + onboarded)
//   /badges      Achievements     (logged in + onboarded)
//   anything else → back to /
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { GuestRoute, OnboardingRoute, ProtectedRoute } from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Quests from "./pages/Quests";
import Stats from "./pages/Stats";
import Badges from "./pages/Badges";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          {/* key makes React reset the form when switching between login and signup */}
          <Route path="/login" element={<GuestRoute><AuthPage key="login" mode="login" /></GuestRoute>} />
          <Route path="/signup" element={<GuestRoute><AuthPage key="signup" mode="signup" /></GuestRoute>} />
          <Route path="/onboarding" element={<OnboardingRoute><Onboarding /></OnboardingRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/quests" element={<ProtectedRoute><Quests /></ProtectedRoute>} />
          <Route path="/stats" element={<ProtectedRoute><Stats /></ProtectedRoute>} />
          <Route path="/badges" element={<ProtectedRoute><Badges /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
