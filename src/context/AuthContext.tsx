import React, { createContext, useState, useEffect, useCallback, ReactNode } from "react";

export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  favorites: string[];
  authModalOpen: boolean;
  authModalMode: "login" | "register";
  authNotice: string;
  openAuthModal: (mode?: "login" | "register", notice?: string) => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<any>;
  register: (name: string, email: string, password: string) => Promise<any>;
  logout: () => void;
  toggleFavorite: (gameId: string) => Promise<void>;
  isFavorite: (gameId: string) => boolean;
}

export const AuthContext = createContext<AuthContextType>({} as AuthContextType);

const TOKEN_KEY = "gameverse_jwt_token";
const API_BASE_URL = process.env.REACT_APP_API_URL || "";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY) || null);
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");
  const [authNotice, setAuthNotice] = useState<string>("");

  // Helper for making authorized API requests
  const apiFetch = useCallback(
    async (endpoint: string, options: RequestInit = {}) => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...((options.headers as Record<string, string>) || {}),
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const fullUrl = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;

      let res: Response;
      try {
        res = await fetch(fullUrl, { ...options, headers });
      } catch (networkErr) {
        throw new Error(`Unable to connect to backend server${API_BASE_URL ? ` at ${API_BASE_URL}` : ""}. Please make sure the server is running.`);
      }

      const text = await res.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch (jsonErr) {
        throw new Error(`Server returned invalid response (${res.status}). Please ensure the backend server ('npm run server') is running.`);
      }

      if (!res.ok) {
        throw new Error(data.message || `Server error (${res.status})`);
      }

      return data;
    },
    [token]
  );

  // Fetch current user and favorites when token is available
  const fetchFavorites = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch("/api/favorites");
      if (data.success) {
        setFavorites(data.gameIds || []);
      }
    } catch (err: any) {
      console.warn("Failed to fetch favorites:", err.message);
    }
  }, [token, apiFetch]);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const data = await apiFetch("/api/auth/me");
          if (data.success) {
            setUser(data.user);
            await fetchFavorites();
          } else {
            logout();
          }
        } catch (err: any) {
          console.warn("Session expired or invalid token:", err.message);
          logout();
        }
      } else {
        setUser(null);
        setFavorites([]);
      }
      setLoading(false);
    };

    initAuth();
  }, [token, apiFetch, fetchFavorites]);

  const openAuthModal = (mode: "login" | "register" = "login", notice: string = "") => {
    setAuthModalMode(mode);
    setAuthNotice(notice);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthNotice("");
  };

  const login = async (email: string, password: string) => {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (data.success && data.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      closeAuthModal();
      return data;
    }
    throw new Error(data.message || "Login failed");
  };

  const register = async (name: string, email: string, password: string) => {
    const data = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });

    if (data.success && data.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      closeAuthModal();
      return data;
    }
    throw new Error(data.message || "Registration failed");
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setFavorites([]);
  };

  const toggleFavorite = async (gameId: string) => {
    if (!token || !user) {
      openAuthModal("login", "Please login or create an account to save favorite games!");
      return;
    }

    const isFav = favorites.includes(gameId);

    try {
      if (isFav) {
        // Optimistic UI update
        setFavorites((prev) => prev.filter((id) => id !== gameId));
        await apiFetch(`/api/favorites/${encodeURIComponent(gameId)}`, {
          method: "DELETE",
        });
      } else {
        // Optimistic UI update
        setFavorites((prev) => [...prev, gameId]);
        await apiFetch("/api/favorites", {
          method: "POST",
          body: JSON.stringify({ gameId }),
        });
      }
    } catch (err: any) {
      console.error("Failed to toggle favorite:", err.message);
      // Revert favorites on error
      fetchFavorites();
    }
  };

  const isFavorite = (gameId: string) => favorites.includes(gameId);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        favorites,
        authModalOpen,
        authModalMode,
        authNotice,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        logout,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
