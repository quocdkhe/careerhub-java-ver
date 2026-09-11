// import type { ErrorMessage } from "@/types/common";
import { ResponseEntity } from "@/types/base";
import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

// This transport-layer module must not depend on Redux/React Query (store.ts
// already depends on it via auth.slice.ts, and importing them back here would
// create an import cycle that crashes on load). Instead it broadcasts a plain
// event; whoever cares about session expiry subscribes independently.
export const authEvents = new EventTarget();
export const SESSION_EXPIRED_EVENT = "session-expired";

// Extend the Axios request config to include a retry flag
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Create a custom Axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL, // your backend URL
  withCredentials: true, // send cookies automatically
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ResponseEntity<string | null>>) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    // Check if:
    // 1. Status is 401
    // 2. We haven't already tried to retry this specific request (prevent infinite loop)
    // 3. The specific condition: The error response specifically lacks a 'message' field
    //    (checking both for no data, or data exists but message is falsy)
    const hasMessage = error.response?.data && error.response.data.message;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !hasMessage
    ) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh the token
        // This assumes your backend sets the new access token in a cookie
        await api.post("/auth/refresh");

        // If successful, retry the original failed request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed (e.g. refresh token expired/revoked) — the session is
        // dead. Broadcast it so the store can clear the stale logged-in user
        // and the query cache can drop data tied to that dead session.
        authEvents.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
        return Promise.reject(refreshError);
      }
    }

    // If it's a 401 WITH a message, or any other error, just reject
    return Promise.reject(error);
  },
);

export default api;
