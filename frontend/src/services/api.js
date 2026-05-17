import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api";

export function createApiClient({ getAccessToken, onUnauthorized }) {
  const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
  });

  api.interceptors.request.use((config) => {
    const token = getAccessToken?.();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  api.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error.config;
      if (!original || original.__isRetry) throw error;

      // Never attempt refresh for auth endpoints or when explicitly skipped.
      const url = String(original.url || "");
      if (original.skipAuthRefresh || url.includes("/auth/")) throw error;

      if (error.response?.status === 401) {
        original.__isRetry = true;
        const ok = await onUnauthorized?.();
        if (ok) return api.request(original);
      }
      throw error;
    }
  );

  return api;
}

