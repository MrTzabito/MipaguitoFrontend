/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_USE_MOCKS: string;
  readonly VITE_API_PROXY?: string;
  readonly VITE_POLLING_PAGOS_MS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
