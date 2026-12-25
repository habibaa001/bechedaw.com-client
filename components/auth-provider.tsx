"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  ApiError,
  api,
  authClient,
  clearToken,
  errorMessage,
  json,
} from "@/lib/api";
import type { User } from "@/lib/types";
interface AuthState {
  user: User | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<User | null>;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    image: string;
    registrationIntent: "buy" | "sell";
  }) => Promise<User>;
  logout: () => Promise<void>;
}
const Context = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const s = await authClient.getSession();
      if (s.error)
        throw new Error(s.error.message ?? "Unable to check the session");
      if (!s.data?.user) {
        setUser(null);
        setError("");
        return null;
      }
      const result = await api<User>("/me", {}, true);
      setUser(result);
      setError("");
      return result;
    } catch (e) {
      setUser(null);
      if (e instanceof ApiError && e.status === 401) setError("");
      else setError(errorMessage(e));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
    const listener = () => {
      void refresh();
    };
    window.addEventListener("focus", listener);
    return () => window.removeEventListener("focus", listener);
  }, [refresh]);
  async function login(email: string, password: string) {
    clearToken();
    const result = await authClient.signIn.email({ email, password });
    if (result.error)
      throw new Error(result.error.message ?? "Invalid credentials");
    const account = await refresh();
    if (!account) throw new Error("Sign-in failed or account suspended");
    return account;
  }
  async function register(data: {
    name: string;
    email: string;
    password: string;
    image: string;
    registrationIntent: "buy" | "sell";
  }) {
    clearToken();
    await api("/auth/sign-up/email", json("POST", data));
    const account = await refresh();
    if (!account) throw new Error("Account created. Please sign in.");
    return account;
  }
  async function logout() {
    const result = await authClient.signOut();
    if (result.error) throw new Error(result.error.message ?? "Logout failed");
    clearToken();
    setUser(null);
    setError("");
  }
  return (
    <Context.Provider
      value={{ user, loading, error, refresh, login, register, logout }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAuth() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("Missing AuthProvider");
  return ctx;
}
