import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default defineConfig((env) =>
  mergeConfig(viteConfig(env), {
    test: {
      environment: "jsdom",
      globals: false,
      setupFiles: ["./src/pruebas/configuracion.ts"],
      css: false,
      env: { VITE_USE_MOCKS: "false", VITE_API_URL: "/api" },
    },
  }),
);
