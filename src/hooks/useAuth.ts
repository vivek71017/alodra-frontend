import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { api, resetAuthInterceptorState } from "../lib/api";
import {
  bootstrapChecking,
  bootstrapFinished,
  credentialsReceived,
  loggedOut,
} from "../store/authSlice";

import { clearGuestSessionId } from "../lib/guestSession";
import type { RootState } from "../store/store";
import type {
  AccessTokenResponse,
  AuthMethodsResponse,
  RegisterResponse,
} from "../types";

/**
 * ============================================================
 * AUTH METHODS
 * ============================================================
 *
 * Gets the authentication methods currently enabled by the
 * administrator.
 *
 * IMPORTANT:
 * This only controls what the frontend displays.
 * The backend independently enforces the same settings.
 */
export function useAuthMethods() {
  return useQuery({
    queryKey: ["auth-methods"],

    queryFn: async () => {
      const { data } = await api.get<AuthMethodsResponse>(
        "/api/v1/auth/methods"
      );

      return data;
    },

    /*
     * Authentication settings don't normally change frequently,
     * so keep them cached for 5 minutes.
     */
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * ============================================================
 * AUTH HOOK
 * ============================================================
 */
export function useAuth() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const { accessToken, role, status } = useSelector(
    (s: RootState) => s.auth
  );

  /**
   * ==========================================================
   * EMAIL + PASSWORD REGISTRATION
   * ==========================================================
   *
   * Backend:
   * POST /api/v1/auth/register
   *
   * The backend creates the account and sends the email OTP.
   */
  const register = useCallback(
    async (
      firstName: string,
      lastName: string,
      email: string,
      password: string
    ) => {
      const normalizedFirstName = firstName.trim();
      const normalizedLastName = lastName.trim();
      const normalizedEmail = email.trim().toLowerCase();

      const { data } = await api.post<RegisterResponse>(
        "/api/v1/auth/register",
        {
          firstName: normalizedFirstName,
          lastName: normalizedLastName,
          email: normalizedEmail,
          password,
        }
      );

      /*
       * Registration does NOT authenticate the user yet.
       *
       * The user must first verify the email OTP.
       */
      return data;
    },
    []
  );

  /**
   * ==========================================================
   * EMAIL OTP VERIFICATION
   * ==========================================================
   *
   * Backend:
   * POST /api/v1/auth/verify-email
   *
   * Successful verification returns an access token.
   */
  const verifyEmail = useCallback(
    async (email: string, otp: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedOtp = otp.trim();

      const { data } = await api.post<AccessTokenResponse>(
        "/api/v1/auth/verify-email",
        {
          email: normalizedEmail,
          otp: normalizedOtp,
        }
      );

      /*
       * Save the newly issued access token in Redux.
       */
      dispatch(
        credentialsReceived({
          accessToken: data.accessToken,
          role: data.role,
        })
      );

      /*
       * User is no longer a guest.
       */
      clearGuestSessionId();

      /*
       * Refresh cart because the user has now authenticated.
       */
      await queryClient.invalidateQueries({
        queryKey: ["cart"],
      });

      return data;
    },
    [dispatch, queryClient]
  );

  /**
   * ==========================================================
   * RESEND EMAIL OTP
   * ==========================================================
   *
   * Backend:
   * POST /api/v1/auth/resend-otp
   */
  const resendOtp = useCallback(async (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();

    await api.post("/api/v1/auth/resend-otp", {
      email: normalizedEmail,
    });
  }, []);

  /**
   * ==========================================================
   * EMAIL + PASSWORD LOGIN
   * ==========================================================
   *
   * Backend:
   * POST /api/v1/auth/login
   */
  const login = useCallback(
    async (email: string, password: string) => {
      const normalizedEmail = email.trim().toLowerCase();

      const { data } = await api.post<AccessTokenResponse>(
        "/api/v1/auth/login",
        {
          email: normalizedEmail,
          password,
        }
      );

      /*
       * Store access token and role.
       */
      dispatch(
        credentialsReceived({
          accessToken: data.accessToken,
          role: data.role,
        })
      );

      /*
       * Convert guest session into authenticated session.
       */
      clearGuestSessionId();

      /*
       * Refresh authenticated cart.
       */
      await queryClient.invalidateQueries({
        queryKey: ["cart"],
      });

      return data;
    },
    [dispatch, queryClient]
  );

  /**
   * ==========================================================
   * PHONE OTP
   * ==========================================================
   *
   * Send phone OTP.
   *
   * Backend:
   * POST /api/v1/auth/send-otp
   */
  const sendOtp = useCallback(async (phone: string) => {
    const normalizedPhone = phone.trim();

    await api.post("/api/v1/auth/send-otp", {
      phone: normalizedPhone,
    });
  }, []);

  /**
   * ==========================================================
   * VERIFY PHONE OTP
   * ==========================================================
   *
   * Backend:
   * POST /api/v1/auth/verify-otp
   */
  const verifyOtp = useCallback(
    async (phone: string, otp: string) => {
      const normalizedPhone = phone.trim();
      const normalizedOtp = otp.trim();

      const { data } = await api.post<AccessTokenResponse>(
        "/api/v1/auth/verify-otp",
        {
          phone: normalizedPhone,
          otp: normalizedOtp,
        }
      );

      /*
       * Store access token.
       */
      dispatch(
        credentialsReceived({
          accessToken: data.accessToken,
          role: data.role,
        })
      );

      /*
       * User is authenticated now.
       */
      clearGuestSessionId();

      /*
       * Refresh cart.
       */
      await queryClient.invalidateQueries({
        queryKey: ["cart"],
      });

      return data;
    },
    [dispatch, queryClient]
  );

  /**
   * ==========================================================
   * GOOGLE LOGIN / GOOGLE SIGNUP
   * ==========================================================
   *
   * Backend:
   * POST /api/v1/auth/google
   *
   * The SAME function intentionally handles both:
   *
   * 1. Google Login
   * 2. Google Signup
   *
   * The backend decides whether:
   *
   * - Google account already exists
   * - Existing email account should be linked
   * - New CUSTOMER account should be created
   */
  const googleLogin = useCallback(
    async (idToken: string) => {
      const { data } = await api.post<AccessTokenResponse>(
        "/api/v1/auth/google",
        {
          idToken,
        }
      );

      /*
       * Google authentication succeeded.
       *
       * Backend has already verified the Google ID token.
       */
      dispatch(
        credentialsReceived({
          accessToken: data.accessToken,
          role: data.role,
        })
      );

      /*
       * Clear guest session after authentication.
       */
      clearGuestSessionId();

      /*
       * Reload authenticated cart.
       */
      await queryClient.invalidateQueries({
        queryKey: ["cart"],
      });

      return data;
    },
    [dispatch, queryClient]
  );

  /**
   * ==========================================================
   * LOGOUT
   * ==========================================================
   *
   * Backend:
   * POST /api/v1/auth/logout
   *
   * Backend revokes the refresh token and clears the
   * httpOnly refresh cookie.
   */
  const logout = useCallback(async () => {
    try {
      /*
       * Tell backend to revoke the refresh token.
       */
      await api.post("/api/v1/auth/logout");
    } finally {
      /*
       * VERY IMPORTANT:
       *
       * If the axios auth interceptor has a refresh request
       * currently in progress, don't allow its old result to
       * authenticate the next session after logout.
       */
      resetAuthInterceptorState();

      /*
       * Clear Redux authentication state.
       */
      dispatch(loggedOut());

      /*
       * Reload/clear authenticated cart state.
       */
      await queryClient.invalidateQueries({
        queryKey: ["cart"],
      });
    }
  }, [dispatch, queryClient]);

  /**
   * ==========================================================
   * RETURN AUTH API
   * ==========================================================
   */
  return {
    accessToken,
    role,
    status,

    isAuthenticated: !!accessToken,

    register,
    verifyEmail,
    resendOtp,

    login,

    sendOtp,
    verifyOtp,

    googleLogin,

    logout,
  };
}

/**
 * ============================================================
 * AUTH BOOTSTRAP
 * ============================================================
 *
 * On the first application load:
 *
 * Redux does not yet have an access token.
 *
 * The refresh token is stored inside an httpOnly cookie.
 *
 * Therefore we call:
 *
 * POST /api/v1/auth/refresh
 *
 * If successful:
 *
 *     refresh cookie
 *          ↓
 *     backend validates token
 *          ↓
 *     new access token
 *          ↓
 *     Redux credentialsReceived()
 *
 * If unsuccessful:
 *
 *     loggedOut()
 *
 * ============================================================
 *
 * AbortController is important here because React development
 * StrictMode can execute effects more than once.
 *
 * Without cancellation, an old bootstrap request can finish
 * after a newer auth state has already been established.
 */
export function useAuthBootstrap() {
  const dispatch = useDispatch();

  const status = useSelector(
    (s: RootState) => s.auth.status
  );

  useEffect(() => {
    /*
     * Only bootstrap when auth is idle.
     */
    if (status !== "idle") {
      return;
    }

    /*
     * Immediately move Redux into checking state.
     */
    dispatch(bootstrapChecking());

    /*
     * Allows React effect cleanup to cancel the request.
     */
    const controller = new AbortController();

    api.post<AccessTokenResponse>(
      "/api/v1/auth/refresh",
      {},
      {
        signal: controller.signal,
      }
    )
      .then(({ data }) => {
        /*
         * Ignore a response from an aborted request.
         */
        if (controller.signal.aborted) {
          return;
        }

        /*
         * Existing session restored successfully.
         */
        dispatch(
          credentialsReceived({
            accessToken: data.accessToken,
            role: data.role,
          })
        );
      })
      .catch(() => {
        /*
         * Ignore errors caused by our own cancellation.
         */
        if (controller.signal.aborted) {
          return;
        }

        /*
         * No valid refresh session.
         *
         * User remains logged out.
         */
        dispatch(loggedOut());
      })
      .finally(() => {
        /*
         * Don't change auth state after cancellation.
         */
        if (controller.signal.aborted) {
          return;
        }

        /*
         * Bootstrap operation has completed.
         */
        dispatch(bootstrapFinished());
      });

    /*
     * React cleanup.
     *
     * This is especially important for StrictMode.
     */
    return () => {
      controller.abort();
    };
  }, [dispatch]);
}