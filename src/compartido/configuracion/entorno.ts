/** Variables de entorno tipadas. Es el único lugar que lee `import.meta.env`. */
export const entorno = {
  apiUrl: import.meta.env.VITE_API_URL || "/api",
  usaMocks: import.meta.env.VITE_USE_MOCKS === "true",
  pollingPagosMs: Number(import.meta.env.VITE_POLLING_PAGOS_MS) || 10_000,
} as const;
