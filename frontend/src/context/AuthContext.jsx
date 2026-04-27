import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

const TOKEN_KEY = "pawpets_token";
const USER_KEY = "pawpets_user";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(Boolean(token && !user));

  const saveSession = (nextToken, nextUser) => {
    if (!nextToken || !nextUser) return;
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser(null);
  };

  const refreshUser = async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await authService.getMe();
      setUser(response.user);
      localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    } catch (_error) {
      clearSession();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && !user) {
      refreshUser();
      return;
    }

    setLoading(false);
  }, [token]);

  const login = async (payload) => {
    const response = await authService.login(payload);
    saveSession(response.token, response.user);
    return response;
  };

  const signup = async (payload) => {
    const response = await authService.signup(payload);

    if (response.token && response.user) {
      saveSession(response.token, response.user);
    }

    return response;
  };

  const updateProfile = async (payload) => {
    const response = await authService.updateProfile(payload);
    setUser(response.user);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    return response;
  };

  const logout = () => {
    clearSession();
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      signup,
      logout,
      refreshUser,
      updateProfile,
      setUser,
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
