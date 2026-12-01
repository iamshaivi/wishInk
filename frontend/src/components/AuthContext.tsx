"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getStoredToken, setStoredToken, wishApi } from "@/lib/api";
import type { UserAccount } from "@/lib/types";
import { AuthModal } from "./AuthModal";

interface AuthContextValue {
  user: UserAccount | null;
  loading: boolean;
  openAuthModal: (mode?: "signin" | "signup") => void;
  logout: () => Promise<void>;
  authVersion: number;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  openAuthModal: () => {},
  logout: async () => {},
  authVersion: 0,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"signin" | "signup">("signin");
  const [authVersion, setAuthVersion] = useState(0);

  const refreshUser = useCallback(async () => {
    const tok = getStoredToken();
    if (!tok) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await wishApi.me();
      if (res.authenticated && res.user) {
        setUser(res.user);
      } else {
        setStoredToken("");
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const openAuthModal = (mode: "signin" | "signup" = "signin") => {
    setModalMode(mode);
    setModalOpen(true);
  };

  const logout = async () => {
    try {
      await wishApi.logout();
    } catch {
      // ignore offline logout
    }
    setStoredToken("");
    setUser(null);
    setAuthVersion((v) => v + 1);
  };

  return (
    <AuthContext.Provider value={{ user, loading, openAuthModal, logout, authVersion }}>
      {children}
      <AuthModal
        open={modalOpen}
        initialMode={modalMode}
        onClose={() => setModalOpen(false)}
        onAuthenticated={(u, token) => {
          setStoredToken(token);
          setUser(u);
          setModalOpen(false);
          setAuthVersion((v) => v + 1);
        }}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
