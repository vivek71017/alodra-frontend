
import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

import { store } from "../store/store";
import {
  credentialsReceived,
  loggedOut,
} from "../store/authSlice";

import { getGuestSessionId } from "./guestSession";

import type { AccessTokenResponse } from "../types";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,

  /*
   * Required for the httpOnly refresh_token cookie.
   */
  withCredentials: true,

  timeout: 30_000,
});

/**
 * Attach access token to authenticated requests.
 *
 * If there is no access token, the guest session ID is
 * attached. The backend uses this for guest cart requests.
 */
api.interceptors.request.use((config) => {
  const { accessToken } = store.getState().auth;

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  } else {
    config.headers["X-Guest-Session-Id"] = getGuestSessionId();
  }

  return config;
});

/**
 * Only one refresh request can run at a time.
 */
let refreshInFlight: Promise<string> | null = null;

/**
 * Generation of the current authentication session.
 *
 * Every logout increments this value.
 *
 * A refresh request that started before logout therefore
 * belongs to an old generation and must not restore the
 * authentication state after logout.
 */
let authGeneration = 0;

/**
 * Reset authentication interceptor state.
 *
 * IMPORTANT:
 * Clearing refreshInFlight alone is not enough because
 * an already-running HTTP request cannot be cancelled
 * merely by removing its Promise reference.
 *
 * Incrementing authGeneration makes any old refresh result
 * invalid for the new session.
 */
export function resetAuthInterceptorState() {
  authGeneration += 1;
  refreshInFlight = null;
}

/**
 * Refresh access token using the httpOnly cookie.
 */
async function refreshAccessToken(
  generationAtStart: number
): Promise<string> {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 10_000);

  try {
    const response =
      await axios.post<AccessTokenResponse>(
        `${import.meta.env.VITE_API_URL}/api/v1/auth/refresh`,
        {},
        {
          withCredentials: true,
          signal: controller.signal,
          timeout: 10_000,
        }
      );

    /*
     * Logout may have happened while the refresh request
     * was running.
     *
     * In that case this response belongs to the old
     * authentication session and MUST NOT authenticate
     * the user again.
     */
    if (generationAtStart !== authGeneration) {
      throw new Error(
        "Authentication session changed while refresh was in progress"
      );
    }

    store.dispatch(
      credentialsReceived({
        accessToken: response.data.accessToken,
        role: response.data.role,
      })
    );

    return response.data.accessToken;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Response interceptor.
 *
 * A normal protected request that receives 401 gets
 * exactly one refresh attempt.
 */
api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const original =
      error.config as
        | (InternalAxiosRequestConfig & {
            _retried?: boolean;
          })
        | undefined;

    const url = original?.url ?? "";

    const isAuthEndpoint =
      url.includes("/auth/login") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/register") ||
      url.includes("/auth/google") ||
      url.includes("/auth/verify-email") ||
      url.includes("/auth/verify-otp");

    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !isAuthEndpoint
    ) {
      original._retried = true;

      /*
       * Capture the current authentication generation
       * before starting/waiting for refresh.
       */
      const generationAtStart = authGeneration;

      try {
        if (!refreshInFlight) {
          refreshInFlight = refreshAccessToken(
            generationAtStart
          ).finally(() => {
            refreshInFlight = null;
          });
        }

        const newToken = await refreshInFlight;

        /*
         * Logout may have occurred while this request
         * was waiting for the shared refresh Promise.
         *
         * Never retry the original request with a token
         * belonging to the previous session.
         */
        if (generationAtStart !== authGeneration) {
          throw new Error(
            "Authentication session changed while waiting for refresh"
          );
        }

        original.headers.Authorization =
          `Bearer ${newToken}`;

        return api(original);
      } catch {
        /*
         * Refresh failed or the authentication generation
         * changed because the user logged out.
         */
        if (generationAtStart === authGeneration) {
          resetAuthInterceptorState();
          store.dispatch(loggedOut());
        }

        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

