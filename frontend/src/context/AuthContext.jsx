import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createApiClient } from "../services/api";
import { authService } from "../services/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [bootstrapped, setBootstrapped] = useState(false);
  const accessTokenRef = useRef(null);

  function setAccessTokenBoth(token) {
    accessTokenRef.current = token;
    setAccessToken(token);
  }

  // Keep the API client stable to avoid refetch flicker on login/logout.
  const api = useMemo(() => {
    const apiClient = createApiClient({
      getAccessToken: () => accessTokenRef.current,
      onUnauthorized: async () => {
        try {
          const data = await authService(apiClient).refresh();
          setAccessTokenBoth(data.accessToken);
          setUser(data.user);
          return true;
        } catch {
          setAccessTokenBoth(null);
          setUser(null);
          return false;
        }
      },
    });
    return apiClient;
  }, []);

  const auth = useMemo(() => authService(api), [api]);

  useEffect(() => {
    let canceled = false;
    (async () => {
      try {
        const data = await auth.refresh();
        if (!canceled) {
          setAccessTokenBoth(data.accessToken);
          setUser(data.user);
        }
      } catch {
        // no refresh cookie yet, that's fine
      } finally {
        if (!canceled) setBootstrapped(true);
      }
    })();
    return () => {
      canceled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({
      api,
      user,
      accessToken,
      bootstrapped,
      async login({ email, password }) {
        const data = await auth.login({ email, password });
        setAccessTokenBoth(data.accessToken);
        setUser(data.user);
        return data;
      },
      async register({ name, email, password, role }) {
        const data = await auth.register({ name, email, password, role });
        setAccessTokenBoth(data.accessToken);
        setUser(data.user);
        return data;
      },
      async logout() {
        try {
          await auth.logout();
        } finally {
          setAccessTokenBoth(null);
          setUser(null);
        }
      },
    }),
    [api, user, accessToken, bootstrapped, auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

