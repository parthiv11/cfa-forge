/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_PROGRESS_ROW_ID?: string;
  readonly VITE_RMATOM_API_BASE?: string;
  readonly VITE_RMATOM_TOKEN?: string;
  readonly VITE_BRAND_NAME?: string;
  readonly VITE_BRAND_SHORT?: string;
  readonly VITE_BRAND_TAGLINE?: string;
  readonly VITE_CLOUD_LABEL?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
