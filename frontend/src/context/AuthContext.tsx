// AuthContext: keeps track of WHO is logged in, for the whole app.
// Any component can call `useAuth()` to get the user and the login/signup/logout functions.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type Profile, type User } from "../lib/api";

// What onboarding sends to the backend
export type ProfileInput = { displayName: string; username: string; avatar: string };

type AuthContextValue = {
  user: User | null; // null = logged out
  loading: boolean; // true while we check the cookie on page load
  justOnboarded: boolean; // true right after onboarding → dashboard plays the "hero awakens" intro
  clearJustOnboarded: () => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (data: ProfileInput) => Promise<void>;
  updateProfile: (profile: Profile) => void; // e.g. after a quest gives XP → Player Card updates instantly
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Wrap the app in this (see App.tsx)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [justOnboarded, setJustOnboarded] = useState(false);

  // On page load: ask the backend "am I logged in?" (it checks the cookie).
  // Note: when logged out, the browser console shows a red "401" for /api/auth/me — that's expected.
  useEffect(() => {
    api<{ user: User }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const data = await api<{ user: User }>("/auth/login", { method: "POST", body: { email, password } });
    setUser(data.user);
  }

  // After signup the profile isn't finished yet, so the route guards send the user to /onboarding
  async function signup(email: string, password: string) {
    const data = await api<{ user: User }>("/auth/register", { method: "POST", body: { email, password } });
    setUser(data.user);
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => {}); // log out locally even if this fails
    setUser(null);
  }

  // Finish onboarding: save name/username/avatar. The updated user has onboarded = true.
  async function saveProfile(input: ProfileInput) {
    const data = await api<{ user: User }>("/profile", { method: "PUT", body: input });
    setJustOnboarded(true); // set together with the user so the intro plays on the dashboard
    setUser(data.user);
  }

  // useCallback keeps this the SAME function between renders,
  // so the intro's timer (which depends on it) doesn't restart every render
  const clearJustOnboarded = useCallback(() => setJustOnboarded(false), []);

  // Swap in a fresh profile (keeps the rest of the user the same)
  const updateProfile = useCallback((profile: Profile) => {
    setUser((u) => (u ? { ...u, profile } : u));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, justOnboarded, clearJustOnboarded, login, signup, logout, saveProfile, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// The hook components use: const { user, logout } = useAuth();
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
