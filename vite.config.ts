import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const usaMocks = env.VITE_USE_MOCKS === "true";

  return {
    plugins: [
      react(),
      tailwindcss(),
      // El service worker de la PWA y el de MSW compiten por el mismo scope: solo uno a la vez.
      VitePWA({
        disable: usaMocks,
        registerType: "autoUpdate",
        injectRegister: "auto",
        includeAssets: ["favicon.svg"],
        manifest: {
          name: "MiPaguito",
          short_name: "MiPaguito",
          description: "Confirma al toque los pagos Yape de tu negocio.",
          lang: "es-PE",
          theme_color: "#6a1f86",
          background_color: "#f6f4fa",
          display: "standalone",
          start_url: "/",
          icons: [{ src: "favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
        },
        workbox: {
          navigateFallbackDenylist: [/^\/api\//],
        },
      }),
    ],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      proxy: usaMocks || !env.VITE_API_PROXY ? undefined : { "/api": { target: env.VITE_API_PROXY, changeOrigin: true } },
    },
  };
});
