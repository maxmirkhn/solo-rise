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
  offline: boolean; // true if that check failed, so we don't know yet who is logged in
  retrySession: () => Promise<void>; // check again (the Retry button)
  loggedOut: boolean; // true after logging out or deleting the account → go to the home page, not /login
  justOnboarded: boolean; // true right after onboarding → dashboard plays the "hero awakens" intro
  clearJustOnboarded: () => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  startGuest: () => Promise<void>; // "Try it now": use the app without an account
  saveProgress: (email: string, password: string) => Promise<void>; // guest → normal account, keeps everything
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
  const [offline, setOffline] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const [justOnboarded, setJustOnboarded] = useState(false);

  // Ask the server who is logged in. A logged-out visitor gets a normal answer (user: null),
  // so an error here means the server couldn't be reached, NOT that the user is logged out.
  const retrySession = useCallback(async (isActive: () => boolean = () => true) => {
    setLoading(true);
    try {
      await loadToken();
      if (!isActive()) return;
      const { user } = await api<{ user: User | null }>("/auth/session");
      if (!isActive()) return;
      setUser(user);
      setOffline(false);
    } catch {
      if (isActive()) setOffline(true);
    } finally {
      if (isActive()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void retrySession(() => active);
    return () => { active = false; };
  }, [retrySession]);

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

  async function startGuest() {
    const data = await api<{ user: User; token?: string }>("/auth/guest", { method: "POST" });
    await saveToken(data.token);
    setLoggedOut(false);
    setUser(data.user);
  }

  // Same account id, now with an email and password: tasks, rounds and streak stay
  async function saveProgress(email: string, password: string) {
    const data = await api<{ user: User; token?: string }>("/auth/claim", { method: "POST", body: { email, password } });
    await saveToken(data.token);
    setUser(data.user);
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => {}); // log out locally even if this fails
    await clearToken();
    setLoggedOut(true);
    setUser(null);
  }

  // Delete account forever (asks the server to check the password first)
  async function deleteAccount(password: string) {
    await api("/auth/account", { method: "DELETE", body: { password } });
    await clearToken();
    setLoggedOut(true);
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
      value={{ user, loading, offline, retrySession: () => retrySession(), loggedOut, justOnboarded, clearJustOnboarded, login, signup, startGuest, saveProgress, logout, saveProfile, updateProfile, deleteAccount }}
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
