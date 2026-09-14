import { useLocation, useNavigate } from "react-router-dom";

type Role = "CUSTOMER" | "ADMIN";

interface LoginRedirectState {
  from?: {
    pathname: string;
    search?: string;
    hash?: string;
  };
}

export function useLoginRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LoginRedirectState | null;

  const from = state?.from;

  return (role: Role) => {
    if (from?.pathname) {
      const destination =
        from.pathname +
        (from.search ?? "") +
        (from.hash ?? "");

      navigate(destination, {
        replace: true,
        state: {},
      });

      return;
    }

    navigate(role === "ADMIN" ? "/admin" : "/account", {
      replace: true,
    });
  };
}