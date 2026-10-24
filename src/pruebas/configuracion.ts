import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { reiniciarBaseDeDatos } from "@/simulador/baseDeDatos";
import { servidor } from "./servidor";

beforeAll(() => servidor.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  cleanup();
  servidor.resetHandlers();
  reiniciarBaseDeDatos();
  localStorage.clear();
});
afterAll(() => servidor.close());
