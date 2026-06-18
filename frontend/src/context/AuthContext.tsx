import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { User } from "@/types";
import { login as apiLogin, signup as apiSignup } from "@/api/endpoints";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { email: string; password: string; name: string; role: "user" | "coach" }) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function decodeTokenPayload(token: string): User | null {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(jsonPayload);
    return {
      id: payload.sub || payload.id || "",
      email: payload.email || "",
      name: payload.name || "",
      role: payload.role || "user",
      goal: payload.goal,
      targets: payload.targets,
    };
  } catch {
    return null;
  }
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("fitforge_token");
    if (storedToken) {
      setToken(storedToken);
      const decoded = decodeTokenPayload(storedToken);
      setUser(decoded);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<void> => {
    try {
      const response = await apiLogin({ email, password });
      const newToken = response.data.access_token;
      localStorage.setItem("fitforge_token", newToken);
      setToken(newToken);
      const decoded = decodeTokenPayload(newToken);
      setUser(decoded);
    } catch (error) {
      throw error;
    }
  }, []);

  const signup = useCallback(
    async (data: {
      email: string;
      password: string;
      name: string;
      role: "user" | "coach";
    }): Promise<void> => {
      try {
        const response = await apiSignup(data);
        const newToken = response.data.access_token;
        localStorage.setItem("fitforge_token", newToken);
        setToken(newToken);
        const decoded = decodeTokenPayload(newToken);
        setUser(decoded);
      } catch (error) {
        throw error;
      }
    },
    []
  );

  const logout = useCallback((): void => {
    localStorage.removeItem("fitforge_token");
    setToken(null);
    setUser(null);
  }, []);

  const isAuthenticated = token !== null && user !== null;

  return (
    <AuthContext.Provider
      value={{ user, token, login, signup, logout, isAuthenticated, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
