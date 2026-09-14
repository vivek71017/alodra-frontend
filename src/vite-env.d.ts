/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_SITE_URL: string;
  // Phase 8: Google Sign-In. Public OAuth client ID only — never a client secret, which
  // has no legitimate reason to ever reach the frontend. See .env.example.
  readonly VITE_GOOGLE_CLIENT_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
