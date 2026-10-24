import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { http } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/pruebas/servidor";
import { api, error } from "@/simulador/servidor";
import { PaginaInicioSesion } from "@/modulos/autenticacion";
import { PaginaValidarPago } from "@/modulos/validacion-pagos";
import { ProveedoresApp } from "../proveedores/ProveedoresApp";
import { RutaProtegida } from "./RutaProtegida";
import { GuardiaRol } from "./GuardiaRol";

function montar(rutaInicial: string) {
  const router = createMemoryRouter(
    [
      { path: "/login", element: <PaginaInicioSesion /> },
      {
        element: <RutaProtegida />,
        children: [
          { path: "/trabajador", element: <GuardiaRol rol="trabajador" />, children: [{ index: true, element: <PaginaValidarPago /> }] },
          { path: "/admin", element: <GuardiaRol rol="admin" />, children: [{ index: true, element: <p>Panel</p> }] },
        ],
      },
    ],
    { initialEntries: [rutaInicial] },
  );
  render(
    <ProveedoresApp>
      <RouterProvider router={router} />
    </ProveedoresApp>,
  );
  return router;
}

describe("flujo de inicio de sesión (contra el backend simulado)", () => {
  it("manda al login a quien no tiene sesión", async () => {
    montar("/trabajador");
    expect(await screen.findByRole("heading", { name: "Hola de nuevo" })).toBeInTheDocument();
  });

  it("muestra el error del servidor si la contraseña es incorrecta", async () => {
    montar("/login");
    await userEvent.type(await screen.findByLabelText("Usuario o correo"), "kevin.huaman");
    await userEvent.type(screen.getByLabelText("Contraseña"), "equivocada");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Usuario o contraseña incorrectos.");
  });

  it("el trabajador entra directo al validador de pagos", async () => {
    const router = montar("/login");
    await userEvent.type(await screen.findByLabelText("Usuario o correo"), "kevin.huaman");
    await userEvent.type(screen.getByLabelText("Contraseña"), "trabajador123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("heading", { name: "Validar pago" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/trabajador");
    expect(screen.getByText(/Atiendes en Bodega Doña Rosa/)).toBeInTheDocument();
  });

  it("redirige al trabajador que intenta abrir el panel de administración", async () => {
    localStorage.setItem("mp.token", "mock.u-t-1");
    const router = montar("/admin");
    expect(await screen.findByRole("heading", { name: "Validar pago" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/trabajador");
  });
  it("redirects to login when the stored token is expired", async () => {
    localStorage.setItem("mp.token", "token-vencido");
    servidor.use(http.post(api("/auth/refresh"), () => error(401, "Sesion terminada.")));

    montar("/trabajador");

    expect(await screen.findByRole("heading", { name: "Hola de nuevo" })).toBeInTheDocument();
    expect(localStorage.getItem("mp.token")).toBeNull();
  });
});
