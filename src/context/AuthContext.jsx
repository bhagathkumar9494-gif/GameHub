import { createContext, useState, useEffect, useCallback } from "react";

export const AuthContext = createContext();

const TOKEN_KEY = "gameverse_jwt_token";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login"); // 'login' | 'register'
  const [authNotice, setAuthNotice] = useState("");

  // Helper for making authorized API requests
  const apiFetch = useCallback(
    async (endpoint, options = {}) => {
      const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      let res;
      try {
        res = await fetch(endpoint, { ...options, headers });
      } catch (networkErr) {
        throw new Error("Unable to connect to backend server. Please make sure 'npm run server' is running on port 5000.");
      }

      const text = await res.text();
      let data = {};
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
    } catch (err) {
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
        } catch (err) {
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

  const openAuthModal = (mode = "login", notice = "") => {
    setAuthModalMode(mode);
    setAuthNotice(notice);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthNotice("");
  };

  const login = async (email, password) => {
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

  const register = async (name, email, password) => {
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

  const toggleFavorite = async (gameId) => {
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
    } catch (err) {
      console.error("Failed to toggle favorite:", err.message);
      // Revert favorites on error
      fetchFavorites();
    }
  };

  const isFavorite = (gameId) => favorites.includes(gameId);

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
