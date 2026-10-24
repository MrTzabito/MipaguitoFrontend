import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

/* Límites entre capas (Clean Architecture). Cada regla dice qué NO puede importar una capa. */
const LIBRERIAS_DE_UI = ["react", "react-dom", "react-router", "react-hook-form", "@hookform/*", "@tanstack/*", "lucide-react"];

const restringir = (patrones) => ["error", { patterns: patrones }];

const fueraDeFeature = {
  group: ["@/modulos/*/casos-de-uso/**", "@/modulos/*/infraestructura/**", "@/modulos/*/presentacion/**", "@/modulos/*/dependencias"],
  message: "Entre módulos solo se usa la API pública (@/modulos/x) o su dominio (@/modulos/x/dominio).",
};
const sinApp = { group: ["@/aplicacion/**"], message: "Los módulos no dependen de la capa aplicacion (composición y rutas)." };
const sinMocks = { group: ["@/simulador/**"], message: "El backend simulado no se importa desde el código de la app." };

export default tseslint.config(
  { ignores: ["dist", "dev-dist", "coverage", "public/mockServiceWorker.js"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2023, globals: globals.browser },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true, allowExportNames: ["useSesion", "useUsuario", "useTema", "OPCIONES_TEMA", "usePagosEnVivo", "useAviso", "variantesBoton"] }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["src/modulos/*/dominio/**/*.ts"],
    rules: {
      "no-restricted-imports": restringir([
        { group: [...LIBRERIAS_DE_UI, "axios", "zod", "msw"], message: "El dominio es TypeScript puro: sin React, HTTP ni librerías." },
        { group: ["../casos-de-uso/**", "../infraestructura/**", "../presentacion/**", "../dependencias", "../../*/casos-de-uso/**", "../../*/infraestructura/**", "../../*/presentacion/**"], message: "El dominio no conoce las otras capas." },
        { group: ["@/compartido/ui", "@/compartido/ui/**", "@/compartido/componentes", "@/compartido/componentes/**", "@/compartido/hooks", "@/compartido/hooks/**", "@/compartido/lib/**"], message: "El dominio no usa piezas de UI ni infraestructura compartida." },
        fueraDeFeature, sinApp, sinMocks,
      ]),
    },
  },
  {
    files: ["src/modulos/*/casos-de-uso/**/*.ts"],
    rules: {
      "no-restricted-imports": restringir([
        { group: [...LIBRERIAS_DE_UI, "axios", "msw"], message: "Los casos de uso no usan React ni HTTP." },
        { group: ["../infraestructura/**", "../presentacion/**", "../dependencias"], message: "Los casos de uso reciben sus dependencias por parámetro." },
        { group: ["@/compartido/ui", "@/compartido/ui/**", "@/compartido/componentes", "@/compartido/componentes/**", "@/compartido/hooks", "@/compartido/hooks/**"], message: "Los casos de uso no usan piezas de UI." },
        fueraDeFeature, sinApp, sinMocks,
      ]),
    },
  },
  {
    files: ["src/modulos/*/presentacion/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": restringir([
        { group: ["axios"], message: "Los componentes no hacen HTTP: usa los hooks del módulo." },
        { group: ["../infraestructura/**", "../../infraestructura/**", "../../../infraestructura/**"], message: "La presentación obtiene implementaciones solo vía dependencias.ts." },
        fueraDeFeature, sinApp, sinMocks,
      ]),
    },
  },
  {
    files: ["src/modulos/*/index.ts", "src/modulos/*/dependencias.ts", "src/modulos/*/infraestructura/**/*.ts"],
    rules: { "no-restricted-imports": restringir([fueraDeFeature, sinApp, sinMocks]) },
  },
  {
    files: ["src/compartido/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": restringir([
        { group: ["@/modulos/**", "@/aplicacion/**", "@/simulador/**"], message: "compartido es la base: no depende de módulos de negocio ni de la app." },
      ]),
    },
  },
  {
    files: ["src/simulador/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": restringir([fueraDeFeature, sinApp]) },
  },
  {
    files: ["**/*.test.{ts,tsx}", "src/pruebas/**"],
    rules: { "no-restricted-imports": "off" },
  },
  {
    files: ["*.config.{js,ts}"],
    languageOptions: { globals: globals.node },
  },
);
