import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "../services/authService";
import { toast } from "sonner";

const AuthContext = createContext(null);
const USER_CACHE_KEY = "wedplan_user";

function readCachedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_CACHE_KEY) || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // Restore from cache immediately so the app renders even if the backend
  // returns a transient 4xx/5xx on boot. A genuine 401 will clear it.
  const [user, setUser] = useState(() => readCachedUser());
  const [loading, setLoading] = useState(true);

  const cacheUser = useCallback((data) => {
    if (data) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data));
    else localStorage.removeItem(USER_CACHE_KEY);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setLoading(false);
      return;
    }
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("getMe timeout")), 8000));
    Promise.race([authService.getMe(), timeout])
      .then((res) => {
        const data = res.data.data;
        setUser(data);
        cacheUser(data);
      })
      .catch((err) => {
        // Only a real auth failure clears the session. A 400/500/network
        // error must never boot the user to login.
        const status = err?.response?.status;
        if (status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          cacheUser(null);
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, [cacheUser]);

  const login = useCallback(async (email, password) => {
    const res = await authService.login({ email, password });
    const { user: userData, tokens } = res.data.data;
    localStorage.setItem("accessToken", tokens.accessToken);
    localStorage.setItem("refreshToken", tokens.refreshToken);
    cacheUser(userData);
    setUser(userData);
    return userData;
  }, [cacheUser]);

  const register = useCallback(async (data) => {
    const res = await authService.register(data);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    cacheUser(null);
    setUser(null);
    toast.success("Logged out successfully!");
  }, [cacheUser]);

  const forgotPassword = useCallback(async (email) => {
    const res = await authService.forgotPassword({ email });
    return res.data;
  }, []);

  const resetPassword = useCallback(async (data) => {
    const res = await authService.resetPassword(data);
    return res.data;
  }, []);

  const updateUser = useCallback((data) => {
    setUser((prev) => {
      const next = { ...prev, ...data };
      cacheUser(next);
      return next;
    });
  }, [cacheUser]);

  const getTokens = useCallback(() => {
    return {
      accessToken: localStorage.getItem("accessToken"),
      refreshToken: localStorage.getItem("refreshToken"),
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, forgotPassword, resetPassword, updateUser, getTokens }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

