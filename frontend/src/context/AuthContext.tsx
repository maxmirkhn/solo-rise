// AuthContext: keeps track of WHO is logged in, for the whole app.
// Any component can call `useAuth()` to get the user and the login/signup/logout functions.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { api, setAuthToken, type Profile, type User } from "../lib/api";

/* ---------- Token storage (Android app only, P8) ----------
   On the website these do nothing — the httpOnly cookie handles login.
   In the Android app the token is saved in phone storage so you stay logged in. */
const isApp = Capacitor.isNativePlatform();
const TOKEN_KEY = "solo-rise-token";

async function saveToken(token: string | undefined) {
  if (!isApp || !token) return;
  setAuthToken(token);
  await Preferences.set({ key: TOKEN_KEY, value: token });
}
async function loadToken() {
  if (!isApp) return;
  const { value } = await Preferences.get({ key: TOKEN_KEY });
  setAuthToken(value);
}
async function clearToken() {
  setAuthToken(null);
  if (isApp) await Preferences.remove({ key: TOKEN_KEY });
}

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
  deleteAccount: (password: string) => Promise<void>; // deletes the account + all data on the server
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Wrap the app in this (see App.tsx)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [justOnboarded, setJustOnboarded] = useState(false);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        await loadToken();
        if (!active) return;
        const { user } = await api<{ user: User | null }>("/auth/session");
        if (active) setUser(user);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void restoreSession();
    return () => { active = false; };
  }, []);

  // The server sends { user, token }. Website uses the cookie; the app keeps the token.
  async function login(email: string, password: string) {
    const data = await api<{ user: User; token?: string }>("/auth/login", { method: "POST", body: { email, password } });
    await saveToken(data.token);
    setUser(data.user);
  }

  // After signup the profile isn't finished yet, so the route guards send the user to /onboarding
  async function signup(email: string, password: string) {
    const data = await api<{ user: User; token?: string }>("/auth/register", { method: "POST", body: { email, password } });
    await saveToken(data.token);
    setUser(data.user);
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => {}); // log out locally even if this fails
    await clearToken();
    setUser(null);
  }

  // Delete account forever (asks the server to check the password first)
  async function deleteAccount(password: string) {
    await api("/auth/account", { method: "DELETE", body: { password } });
    await clearToken();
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
      value={{ user, loading, justOnboarded, clearJustOnboarded, login, signup, logout, saveProfile, updateProfile, deleteAccount }}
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
