import { useEffect, useRef } from "react";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: {
              credential: string;
            }) => void;
          }) => void;

          renderButton: (
            parent: HTMLElement,
            options: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

const SCRIPT_ID = "google-identity-services";
const SCRIPT_SRC =
  "https://accounts.google.com/gsi/client";

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  const existingScript =
    document.getElementById(SCRIPT_ID);

  if (existingScript) {
    return new Promise((resolve, reject) => {
      const check = () => {
        if (window.google?.accounts?.id) {
          resolve();
          return;
        }

        if (!document.getElementById(SCRIPT_ID)) {
          reject(
            new Error(
              "Google Identity Services script was removed"
            )
          );
          return;
        }

        window.setTimeout(check, 50);
      };

      check();
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google?.accounts?.id) {
        resolve();
      } else {
        reject(
          new Error(
            "Google Identity Services is unavailable"
          )
        );
      }
    };

    script.onerror = () => {
      reject(
        new Error(
          "Could not load Google Identity Services"
        )
      );
    };

    document.head.appendChild(script);
  });
}

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => void;
}

export function GoogleSignInButton({
  onCredential,
}: GoogleSignInButtonProps) {
  const containerRef =
    useRef<HTMLDivElement>(null);

  const clientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !containerRef.current) {
      return;
    }

    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (
          cancelled ||
          !containerRef.current ||
          !window.google
        ) {
          return;
        }

        /*
         * Prevent duplicate GIS buttons when the component
         * is remounted or React StrictMode runs effects twice.
         */
        containerRef.current.innerHTML = "";

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (cancelled) {
              return;
            }

            if (!response.credential) {
              return;
            }

            onCredential(response.credential);
          },
        });

        window.google.accounts.id.renderButton(
          containerRef.current,
          {
            theme: "outline",
            size: "large",
            width: 320,
            text: "continue_with",
            shape: "rectangular",
          }
        );
      })
      .catch(() => {
        /*
         * The parent page can continue showing other
         * authentication options if Google cannot load.
         */
      });

    return () => {
      cancelled = true;

      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [clientId, onCredential]);

  if (!clientId) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="flex justify-center min-h-[44px]"
    />
  );
}