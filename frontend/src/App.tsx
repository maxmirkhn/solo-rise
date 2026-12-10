// App: the root component. Sets up login state (AuthProvider) and the pages (routes).
//
//   /            Landing page     (everyone)
//   /login       Log in           (only when logged out)
//   /signup      Sign up          (only when logged out)
//   /onboarding  Create your hero (logged in, profile not finished)
//   /dashboard   Home             (logged in + onboarded)
//   /quests      Quest board      (logged in + onboarded)
//   /challenges  7-day plans      (logged in + onboarded)
//   /focus       Pomodoro timer   (logged in + onboarded)
//   /stats       Stats + streak   (logged in + onboarded)
//   /badges      Achievements     (logged in + onboarded)
//   /progress    Chart + history  (logged in + onboarded)
//   /account     Account + delete (logged in + onboarded)
//   /forgot-password, /reset-password  Forgot password flow
//   /privacy     Privacy Policy   (everyone)
//   anything else → back to /
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { GuestRoute, OnboardingRoute, ProtectedRoute } from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Quests from "./pages/Quests";
import Challenges from "./pages/Challenges";
import Focus from "./pages/Focus";
import Stats from "./pages/Stats";
import Badges from "./pages/Badges";
import Progress from "./pages/Progress";
import Account from "./pages/Account";
import Privacy from "./pages/Privacy";
import { ForgotPassword, ResetPassword } from "./pages/PasswordReset";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          {/* key makes React reset the form when switching between login and signup */}
          <Route path="/login" element={<GuestRoute><AuthPage key="login" mode="login" /></GuestRoute>} />
          <Route path="/signup" element={<GuestRoute><AuthPage key="signup" mode="signup" /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
          {/* Public: the email link must work even if you are logged in on this device */}
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/onboarding" element={<OnboardingRoute><Onboarding /></OnboardingRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/quests" element={<ProtectedRoute><Quests /></ProtectedRoute>} />
          <Route path="/challenges" element={<ProtectedRoute><Challenges /></ProtectedRoute>} />
          <Route path="/focus"element={<ProtectedRoute><Focus /></ProtectedRoute>} />
          <Route path="/stats"element={<ProtectedRoute><Stats /></ProtectedRoute>} />
          <Route path="/badges" element={<ProtectedRoute><Badges /></ProtectedRoute>} />
          <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
          <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
